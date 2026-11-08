import { Schema, model } from "mongoose";

const darkHistoryChannelSchema = new Schema(
  {
    guildId: {
      type: String,
      required: true,
    },
    channelId: {
      type: String,
      required: true,
      unique: true,
    },
  },
  {
    timestamps: true,
  },
);

export default model("DarkHistoryChannel", darkHistoryChannelSchema, "DarkHistoryChannel");