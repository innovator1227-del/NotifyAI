import mongoose from "mongoose";

const metaConnectionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    platform: {
      type: String,
      enum: ["Facebook", "Instagram", "WhatsApp"],
      required: true,
    },
    accountId: {
      type: String,
      required: true,
    },
    accountName: {
      type: String,
      default: "",
    },
    accessToken: {
      type: String,
      default: "",
      select: false,
    },
    tokenExpiresAt: {
      type: Date,
      default: null,
    },
    status: {
      type: String,
      enum: ["connected", "disconnected", "expired"],
      default: "connected",
    },
  },
  { timestamps: true },
);

metaConnectionSchema.index({ platform: 1, accountId: 1 }, { unique: true });

export default mongoose.model("MetaConnection", metaConnectionSchema);
