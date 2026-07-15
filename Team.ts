import { Schema, model, models, Document, Model } from "mongoose";

export interface ITeam extends Document {
  name: string;
  shortName: string; // e.g. MI, CSK
  season: Schema.Types.ObjectId;
  logo?: string;
  owner: Schema.Types.ObjectId; // ref User (team_owner)
  coach?: string;
  purse: number; // total purse allocated
  remainingPurse: number; // updated live during auction
  maxPlayers: number;
  maxOverseasPlayers: number;
  primaryColor: string;
  secondaryColor: string;
  players: Schema.Types.ObjectId[]; // ref Player, bought squad
  overseasCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const TeamSchema = new Schema<ITeam>(
  {
    name: { type: String, required: true, trim: true },
    shortName: { type: String, required: true, uppercase: true, maxlength: 6 },
    season: { type: Schema.Types.ObjectId, ref: "Season", required: true, index: true },
    logo: { type: String, default: "" },
    owner: { type: Schema.Types.ObjectId, ref: "User", required: true },
    coach: { type: String, default: "" },
    purse: { type: Number, required: true, default: 10000000 },
    remainingPurse: { type: Number, required: true, default: 10000000 },
    maxPlayers: { type: Number, default: 18 },
    maxOverseasPlayers: { type: Number, default: 6 },
    primaryColor: { type: String, default: "#e8b84b" },
    secondaryColor: { type: String, default: "#0c0c11" },
    players: [{ type: Schema.Types.ObjectId, ref: "Player" }],
    overseasCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

TeamSchema.index({ season: 1, shortName: 1 }, { unique: true });

const Team: Model<ITeam> = models.Team || model<ITeam>("Team", TeamSchema);
export default Team;
