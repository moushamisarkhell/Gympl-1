import { Schema, model, models, Document, Model } from "mongoose";

export interface IBidHistory extends Document {
  auction: Schema.Types.ObjectId;
  player: Schema.Types.ObjectId;
  team: Schema.Types.ObjectId;
  amount: number;
  placedBy: Schema.Types.ObjectId; // ref User
  createdAt: Date;
}

const BidHistorySchema = new Schema<IBidHistory>(
  {
    auction: { type: Schema.Types.ObjectId, ref: "Auction", required: true, index: true },
    player: { type: Schema.Types.ObjectId, ref: "Player", required: true, index: true },
    team: { type: Schema.Types.ObjectId, ref: "Team", required: true },
    amount: { type: Number, required: true },
    placedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

const BidHistory: Model<IBidHistory> =
  models.BidHistory || model<IBidHistory>("BidHistory", BidHistorySchema);
export default BidHistory;
