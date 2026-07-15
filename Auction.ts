import { Schema, model, models, Document, Model } from "mongoose";

export type AuctionStatus = "scheduled" | "live" | "paused" | "completed";

export interface IAuction extends Document {
  season: Schema.Types.ObjectId;
  name: string;
  status: AuctionStatus;
  currentPlayer?: Schema.Types.ObjectId; // ref Player
  currentPrice: number;
  currentBidder?: Schema.Types.ObjectId; // ref Team
  timerSeconds: number; // configured countdown length
  timerEndsAt?: Date; // computed deadline for the current bid window
  bidIncrement: number;
  playerQueue: Schema.Types.ObjectId[]; // ordered ref Player, not yet auctioned
  soldPlayers: Schema.Types.ObjectId[];
  unsoldPlayers: Schema.Types.ObjectId[];
  managedBy: Schema.Types.ObjectId; // ref User (auction_manager)
  startedAt?: Date;
  endedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const AuctionSchema = new Schema<IAuction>(
  {
    season: { type: Schema.Types.ObjectId, ref: "Season", required: true, index: true },
    name: { type: String, required: true },
    status: {
      type: String,
      enum: ["scheduled", "live", "paused", "completed"],
      default: "scheduled",
      index: true,
    },
    currentPlayer: { type: Schema.Types.ObjectId, ref: "Player", default: null },
    currentPrice: { type: Number, default: 0 },
    currentBidder: { type: Schema.Types.ObjectId, ref: "Team", default: null },
    timerSeconds: { type: Number, default: 30 },
    timerEndsAt: { type: Date, default: null },
    bidIncrement: { type: Number, default: 100000 },
    playerQueue: [{ type: Schema.Types.ObjectId, ref: "Player" }],
    soldPlayers: [{ type: Schema.Types.ObjectId, ref: "Player" }],
    unsoldPlayers: [{ type: Schema.Types.ObjectId, ref: "Player" }],
    managedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    startedAt: { type: Date },
    endedAt: { type: Date },
  },
  { timestamps: true }
);

const Auction: Model<IAuction> = models.Auction || model<IAuction>("Auction", AuctionSchema);
export default Auction;
