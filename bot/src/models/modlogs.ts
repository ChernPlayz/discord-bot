import { Schema, model } from "mongoose";

export interface IInfraction {
  caseId: number;
  infractionType: "BAN" | "KICK" | "MUTE" | "WARN";
  reason: string;
  moderatorId: string;
  duration?: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IModlogs {
  guildId: string;
  userId: string;
  infractions: IInfraction[];
}

const infractionSchema = new Schema<IInfraction>(
  {
    caseId: {
      type: Number,
      required: true,
    },
    infractionType: {
      type: String,
      required: true,
      enum: ["BAN", "KICK", "MUTE", "WARN"],
    },
    reason: {
      type: String,
      default: "No reason provided",
    },
    moderatorId: {
      type: String,
      required: true,
    },
    duration: {
      type: Number,
    },
  },
  {
    timestamps: true,
  },
);

const modlogsSchema = new Schema<IModlogs>(
  {
    guildId: {
      type: String,
      required: true,
    },
    userId: {
      type: String,
      required: true,
    },
    infractions: [infractionSchema],
  },
);

export default model<IModlogs>("Modlogs", modlogsSchema, "Modlogs");