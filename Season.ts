import { Schema, model, models, Document, Model } from "mongoose";

export interface ISeason extends Document {
  tournament: Schema.Types.ObjectId;
  name: string; // e.g. "Season 4"
  year: number;
  defaultPurse: number;
  maxPlayersPerTeam: number;
  maxOverseasPlayersPerTeam: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const SeasonSchema = new Schema<ISeason>(
  {
    tournament: { type: Schema.Types.ObjectId, ref: "Tournament", required: true, index: true },
    name: { type: String, required: true, trim: true },
    year: { type: Number, required: true },
    defaultPurse: { type: Number, required: true, default: 10000000 }, // in minor currency units
    maxPlayersPerTeam: { type: Number, default: 18 },
    maxOverseasPlayersPerTeam: { type: Number, default: 6 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const Season: Model<ISeason> = models.Season || model<ISeason>("Season", SeasonSchema);
export default Season;
