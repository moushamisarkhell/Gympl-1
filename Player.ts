import { Schema, model, models, Document, Model } from "mongoose";

export type PlayerRole = "batsman" | "bowler" | "all_rounder" | "wicket_keeper";
export type PlayerStatus = "available" | "sold" | "unsold" | "skipped" | "in_auction";

export interface IPlayer extends Document {
  season: Schema.Types.ObjectId;
  name: string;
  photo?: string;
  role: PlayerRole;
  battingStyle?: string;
  bowlingStyle?: string;
  age?: number;
  nationality?: string;
  category: string; // e.g. "Marquee", "A", "B", "C"
  basePrice: number;
  previousTeam?: string;
  fitness?: string;
  description?: string;
  isOverseas: boolean;

  // Stats
  matches?: number;
  runs?: number;
  wickets?: number;
  strikeRate?: number;
  economy?: number;

  // Auction state
  status: PlayerStatus;
  soldPrice?: number;
  soldTo?: Schema.Types.ObjectId; // ref Team
  auctionOrder?: number;

  createdAt: Date;
  updatedAt: Date;
}

const PlayerSchema = new Schema<IPlayer>(
  {
    season: { type: Schema.Types.ObjectId, ref: "Season", required: true, index: true },
    name: { type: String, required: true, trim: true },
    photo: { type: String, default: "" },
    role: {
      type: String,
      enum: ["batsman", "bowler", "all_rounder", "wicket_keeper"],
      required: true,
    },
    battingStyle: { type: String, default: "" },
    bowlingStyle: { type: String, default: "" },
    age: { type: Number },
    nationality: { type: String, default: "" },
    category: { type: String, default: "B" },
    basePrice: { type: Number, required: true, default: 200000 },
    previousTeam: { type: String, default: "" },
    fitness: { type: String, default: "Fit" },
    description: { type: String, default: "" },
    isOverseas: { type: Boolean, default: false },

    matches: { type: Number, default: 0 },
    runs: { type: Number, default: 0 },
    wickets: { type: Number, default: 0 },
    strikeRate: { type: Number, default: 0 },
    economy: { type: Number, default: 0 },

    status: {
      type: String,
      enum: ["available", "sold", "unsold", "skipped", "in_auction"],
      default: "available",
      index: true,
    },
    soldPrice: { type: Number },
    soldTo: { type: Schema.Types.ObjectId, ref: "Team" },
    auctionOrder: { type: Number },
  },
  { timestamps: true }
);

PlayerSchema.index({ season: 1, status: 1 });
PlayerSchema.index({ name: "text" });

const Player: Model<IPlayer> = models.Player || model<IPlayer>("Player", PlayerSchema);
export default Player;
