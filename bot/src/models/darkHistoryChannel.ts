import { Schema, model } from "mongoose";

interface IDarkHistoryChannel {
  guildId: string;
  channelId: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const darkHistoryChannelSchema = new Schema<IDarkHistoryChannel>(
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

export default model<IDarkHistoryChannel>(
  "DarkHistoryChannel",
  darkHistoryChannelSchema,
  "DarkHistoryChannel",
);