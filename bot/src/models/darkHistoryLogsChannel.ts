import { Schema, model } from "mongoose";

interface IDarkHistoryLogsChannel {
  guildId: string;
  channelId: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const darkHistoryLogsChannelSchema = new Schema<IDarkHistoryLogsChannel>(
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

export default model<IDarkHistoryLogsChannel>(
  "DarkHistoryLogsChannel",
  darkHistoryLogsChannelSchema,
  "DarkHistoryLogsChannel",
);