import { Schema, model } from "mongoose";

interface IModlogsChannel {
  guildId: string;
  channelId: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const modlogsChannelSchema = new Schema<IModlogsChannel>(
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

export default model<IModlogsChannel>("ModlogsChannel", modlogsChannelSchema, "ModlogsChannel");