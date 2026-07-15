import { Auction, Player, Team, BidHistory, Transaction, Notification } from "@/models";
import { ApiError } from "@/lib/apiAuth";
import { getIO, SOCKET_EVENTS, auctionRoom } from "@/socket/io";
import type { Types } from "mongoose";

async function loadAuction(auctionId: string) {
  const auction = await Auction.findById(auctionId);
  if (!auction) throw new ApiError("Auction not found", 404);
  return auction;
}

function emit(auctionId: string, event: string, payload: unknown) {
  try {
    getIO().to(auctionRoom(auctionId)).emit(event, payload);
  } catch {
    // Socket server unavailable (e.g. running `next dev` without server.js) —
    // API behaviour still succeeds, clients simply won't get a push update.
  }
}

/** Pulls the next player off the queue and puts them up for bidding. */
async function advanceToNextPlayer(auctionId: string) {
  const auction = await loadAuction(auctionId);
  if (auction.playerQueue.length === 0) {
    auction.status = "completed";
    auction.endedAt = new Date();
    auction.currentPlayer = null as any;
    auction.timerEndsAt = null;
    await auction.save();
    emit(auctionId, SOCKET_EVENTS.AUCTION_COMPLETED, { auctionId });
    return auction;
  }

  const nextPlayerId = auction.playerQueue.shift();
  auction.currentPlayer = nextPlayerId as any;
  auction.currentPrice = 0;
  auction.currentBidder = null as any;
  auction.timerEndsAt = new Date(Date.now() + auction.timerSeconds * 1000);
  await auction.save();

  await Player.findByIdAndUpdate(nextPlayerId, { status: "in_auction" });
  const player = await Player.findById(nextPlayerId);

  emit(auctionId, SOCKET_EVENTS.PLAYER_NEXT, { player, auction });
  return auction;
}

export async function startAuction(auctionId: string, managerId: string) {
  const auction = await loadAuction(auctionId);
  if (auction.status === "live") throw new ApiError("Auction already live", 400);

  auction.status = "live";
  auction.startedAt = auction.startedAt ?? new Date();
  auction.managedBy = managerId as any;
  await auction.save();

  emit(auctionId, SOCKET_EVENTS.AUCTION_STARTED, { auctionId });

  if (!auction.currentPlayer) {
    await advanceToNextPlayer(auctionId);
  }
  return auction;
}

export async function pauseAuction(auctionId: string) {
  const auction = await loadAuction(auctionId);
  if (auction.status !== "live") throw new ApiError("Auction is not live", 400);
  auction.status = "paused";
  await auction.save();
  emit(auctionId, SOCKET_EVENTS.AUCTION_PAUSED, { auctionId });
  return auction;
}

export async function resumeAuction(auctionId: string) {
  const auction = await loadAuction(auctionId);
  if (auction.status !== "paused") throw new ApiError("Auction is not paused", 400);
  auction.status = "live";
  // Give a fresh full timer window on resume so bidders aren't penalized.
  auction.timerEndsAt = new Date(Date.now() + auction.timerSeconds * 1000);
  await auction.save();
  emit(auctionId, SOCKET_EVENTS.AUCTION_RESUMED, { auctionId });
  return auction;
}

export async function restartTimer(auctionId: string) {
  const auction = await loadAuction(auctionId);
  if (auction.status !== "live") throw new ApiError("Auction is not live", 400);
  auction.timerEndsAt = new Date(Date.now() + auction.timerSeconds * 1000);
  await auction.save();
  emit(auctionId, SOCKET_EVENTS.TIMER_RESTARTED, { seconds: auction.timerSeconds });
  return auction;
}

interface PlaceBidInput {
  auctionId: string;
  teamId: string;
  userId: string;
}

/** Places the next valid bid: currentPrice + bidIncrement, from a team with enough purse. */
export async function placeBid({ auctionId, teamId, userId }: PlaceBidInput) {
  const auction = await loadAuction(auctionId);
  if (auction.status !== "live") throw new ApiError("Auction is not live", 400);
  if (!auction.currentPlayer) throw new ApiError("No player is currently up for auction", 400);
  if (auction.currentBidder?.toString() === teamId) {
    throw new ApiError("Your team is already the highest bidder", 400);
  }

  const team = await Team.findById(teamId);
  if (!team) throw new ApiError("Team not found", 404);
  if (team.players.length >= team.maxPlayers) {
    throw new ApiError("Team has reached maximum squad size", 400);
  }

  const player = await Player.findById(auction.currentPlayer);
  if (!player) throw new ApiError("Player not found", 404);

  const nextAmount =
    auction.currentPrice > 0 ? auction.currentPrice + auction.bidIncrement : player.basePrice;

  if (team.remainingPurse < nextAmount) {
    throw new ApiError("Insufficient purse remaining for this bid", 400);
  }
  if (player.isOverseas && team.overseasCount >= team.maxOverseasPlayers) {
    throw new ApiError("Team has reached maximum overseas player limit", 400);
  }

  auction.currentPrice = nextAmount;
  auction.currentBidder = teamId as any;
  // Placing a bid resets the countdown window (standard auction behaviour).
  auction.timerEndsAt = new Date(Date.now() + auction.timerSeconds * 1000);
  await auction.save();

  await BidHistory.create({
    auction: auctionId,
    player: player._id,
    team: teamId,
    amount: nextAmount,
    placedBy: userId,
  });

  emit(auctionId, SOCKET_EVENTS.BID_PLACED, {
    auctionId,
    playerId: player._id,
    teamId,
    amount: nextAmount,
    timerEndsAt: auction.timerEndsAt,
  });

  return auction;
}

export async function sellCurrentPlayer(auctionId: string, userId: string) {
  const auction = await loadAuction(auctionId);
  if (!auction.currentPlayer) throw new ApiError("No player is currently up for auction", 400);
  if (!auction.currentBidder) throw new ApiError("No bids have been placed for this player", 400);

  const player = await Player.findById(auction.currentPlayer);
  const team = await Team.findById(auction.currentBidder);
  if (!player || !team) throw new ApiError("Player or team not found", 404);

  player.status = "sold";
  player.soldPrice = auction.currentPrice;
  player.soldTo = team._id;
  await player.save();

  team.players.push(player._id as Types.ObjectId);
  team.remainingPurse -= auction.currentPrice;
  if (player.isOverseas) team.overseasCount += 1;
  await team.save();

  auction.soldPlayers.push(player._id as Types.ObjectId);
  await auction.save();

  await Transaction.create({
    season: auction.season,
    auction: auction._id,
    player: player._id,
    team: team._id,
    type: "sold",
    amount: auction.currentPrice,
    createdBy: userId,
  });

  await Notification.create({
    user: team.owner,
    type: "player_sold",
    title: "Player acquired",
    message: `${player.name} joined ${team.name} for ${auction.currentPrice}`,
  });

  emit(auctionId, SOCKET_EVENTS.PLAYER_SOLD, {
    player,
    team: { id: team._id, name: team.name, remainingPurse: team.remainingPurse },
    amount: auction.currentPrice,
  });

  return advanceToNextPlayer(auctionId);
}

export async function markUnsold(auctionId: string) {
  const auction = await loadAuction(auctionId);
  if (!auction.currentPlayer) throw new ApiError("No player is currently up for auction", 400);

  const player = await Player.findById(auction.currentPlayer);
  if (!player) throw new ApiError("Player not found", 404);

  player.status = "unsold";
  await player.save();

  auction.unsoldPlayers.push(player._id as Types.ObjectId);
  await auction.save();

  emit(auctionId, SOCKET_EVENTS.PLAYER_UNSOLD, { player });

  return advanceToNextPlayer(auctionId);
}

export async function skipCurrentPlayer(auctionId: string) {
  const auction = await loadAuction(auctionId);
  if (!auction.currentPlayer) throw new ApiError("No player is currently up for auction", 400);

  const playerId = auction.currentPlayer;
  // Send the player to the back of the queue instead of resolving them.
  auction.playerQueue.push(playerId);
  await Player.findByIdAndUpdate(playerId, { status: "available" });
  await auction.save();

  emit(auctionId, SOCKET_EVENTS.PLAYER_SKIPPED, { playerId });

  return advanceToNextPlayer(auctionId);
}
