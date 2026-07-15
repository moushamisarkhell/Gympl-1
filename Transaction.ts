import { Schema, model, models, Document, Model } from "mongoose";

export type TransactionType = "sold" | "unsold" | "purse_adjustment" | "refund";

export interface ITransaction extends Document {
  season: Schema.Types.ObjectId;
  auction: Schema.Types.ObjectId;
  player?: Schema.Types.ObjectId;
  team?: Schema.Types.ObjectId;
  type: TransactionType;
  amount: number;
  note?: string;
  createdBy: Schema.Types.ObjectId;
  createdAt: Date;
}

const TransactionSchema = new Schema<ITransaction>(
  {
    season: { type: Schema.Types.ObjectId, ref: "Season", required: true, index: true },
    auction: { type: Schema.Types.ObjectId, ref: "Auction", required: true },
    player: { type: Schema.Types.ObjectId, ref: "Player" },
    team: { type: Schema.Types.ObjectId, ref: "Team" },
    type: {
      type: String,
      enum: ["sold", "unsold", "purse_adjustment", "refund"],
      required: true,
    },
    amount: { type: Number, required: true, default: 0 },
    note: { type: String, default: "" },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

const Transaction: Model<ITransaction> =
  models.Transaction || model<ITransaction>("Transaction", TransactionSchema);
export default Transaction;
