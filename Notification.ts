import { Schema, model, models, Document, Model } from "mongoose";

export type NotificationType =
  | "player_sold"
  | "player_unsold"
  | "auction_started"
  | "auction_paused"
  | "auction_resumed"
  | "auction_completed"
  | "outbid"
  | "system";

export interface INotification extends Document {
  user: Schema.Types.ObjectId; // recipient
  type: NotificationType;
  title: string;
  message: string;
  link?: string;
  read: boolean;
  createdAt: Date;
}

const NotificationSchema = new Schema<INotification>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    type: {
      type: String,
      enum: [
        "player_sold",
        "player_unsold",
        "auction_started",
        "auction_paused",
        "auction_resumed",
        "auction_completed",
        "outbid",
        "system",
      ],
      required: true,
    },
    title: { type: String, required: true },
    message: { type: String, required: true },
    link: { type: String, default: "" },
    read: { type: Boolean, default: false, index: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

const Notification: Model<INotification> =
  models.Notification || model<INotification>("Notification", NotificationSchema);
export default Notification;
