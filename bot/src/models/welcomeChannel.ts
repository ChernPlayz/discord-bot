import { Schema, model } from "mongoose";

interface IWelcomeChannel {
  guildId: string;
  channelId: string;
  customMessage?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const welcomeChannelSchema = new Schema<IWelcomeChannel>(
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
    customMessage: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

export default model<IWelcomeChannel>("WelcomeChannel", welcomeChannelSchema, "WelcomeChannel");