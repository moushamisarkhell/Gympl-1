import { Schema, model, models, Document, Model } from "mongoose";

export interface ISettings extends Document {
  websiteName: string;
  tagline?: string;
  logo?: string;
  favicon?: string;
  primaryColor: string;
  secondaryColor: string;
  auctionTimerSeconds: number;
  currency: string; // e.g. "INR", "USD"
  currencySymbol: string;
  minimumBidIncrement: number;
  maxTeams: number;
  maxPlayersPerTeam: number;
  socialLinks: {
    twitter?: string;
    instagram?: string;
    youtube?: string;
    facebook?: string;
  };
  updatedBy: Schema.Types.ObjectId;
  updatedAt: Date;
}

const SettingsSchema = new Schema<ISettings>(
  {
    websiteName: { type: String, default: "Gym Premier League" },
    tagline: { type: String, default: "Where Champions Are Bought" },
    logo: { type: String, default: "" },
    favicon: { type: String, default: "" },
    primaryColor: { type: String, default: "#e8b84b" },
    secondaryColor: { type: String, default: "#d81e3f" },
    auctionTimerSeconds: { type: Number, default: 30 },
    currency: { type: String, default: "INR" },
    currencySymbol: { type: String, default: "₹" },
    minimumBidIncrement: { type: Number, default: 100000 },
    maxTeams: { type: Number, default: 10 },
    maxPlayersPerTeam: { type: Number, default: 18 },
    socialLinks: {
      twitter: { type: String, default: "" },
      instagram: { type: String, default: "" },
      youtube: { type: String, default: "" },
      facebook: { type: String, default: "" },
    },
    updatedBy: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: { createdAt: false, updatedAt: true } }
);

const Settings: Model<ISettings> =
  models.Settings || model<ISettings>("Settings", SettingsSchema);
export default Settings;
