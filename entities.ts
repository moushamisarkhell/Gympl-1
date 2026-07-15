export interface Tournament {
  _id: string;
  name: string;
  slug: string;
  logo?: string;
  description?: string;
  startDate?: string;
  endDate?: string;
  isActive: boolean;
}

export interface Season {
  _id: string;
  tournament: string | Tournament;
  name: string;
  year: number;
  defaultPurse: number;
  maxPlayersPerTeam: number;
  maxOverseasPlayersPerTeam: number;
  isActive: boolean;
}

export interface TeamLite {
  _id: string;
  name: string;
  shortName: string;
  logo?: string;
  owner: { _id: string; name: string; email: string } | string;
  coach?: string;
  purse: number;
  remainingPurse: number;
  maxPlayers: number;
  maxOverseasPlayers: number;
  primaryColor: string;
  secondaryColor: string;
  players: unknown[];
}

export type PlayerRole = "batsman" | "bowler" | "all_rounder" | "wicket_keeper";
export type PlayerStatus = "available" | "sold" | "unsold" | "skipped" | "in_auction";

export interface PlayerFull {
  _id: string;
  season: string;
  name: string;
  photo?: string;
  role: PlayerRole;
  battingStyle?: string;
  bowlingStyle?: string;
  age?: number;
  nationality?: string;
  category: string;
  basePrice: number;
  previousTeam?: string;
  fitness?: string;
  description?: string;
  isOverseas: boolean;
  matches?: number;
  runs?: number;
  wickets?: number;
  strikeRate?: number;
  economy?: number;
  status: PlayerStatus;
  soldPrice?: number;
  soldTo?: { _id: string; name: string } | string;
}

export interface AuctionSummary {
  _id: string;
  season: string;
  name: string;
  status: "scheduled" | "live" | "paused" | "completed";
  timerSeconds: number;
  bidIncrement: number;
  playerQueue: string[];
  soldPlayers: string[];
  unsoldPlayers: string[];
}

export interface AdminUser {
  _id: string;
  name: string;
  email: string;
  role: "super_admin" | "auction_manager" | "team_owner" | "viewer";
  team?: { _id: string; name: string; shortName: string } | null;
  isActive: boolean;
  lastLogin?: string;
}
