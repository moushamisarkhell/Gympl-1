import { Schema, model, models, Document, Model } from "mongoose";

export interface ITournament extends Document {
  name: string;
  slug: string;
  logo?: string;
  description?: string;
  startDate?: Date;
  endDate?: Date;
  isActive: boolean;
  createdBy: Schema.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const TournamentSchema = new Schema<ITournament>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    logo: { type: String, default: "" },
    description: { type: String, default: "" },
    startDate: { type: Date },
    endDate: { type: Date },
    isActive: { type: Boolean, default: true },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);

const Tournament: Model<ITournament> =
  models.Tournament || model<ITournament>("Tournament", TournamentSchema);
export default Tournament;
