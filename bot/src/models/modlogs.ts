import mongoose, { Schema, Document, Types } from "mongoose";

export interface IInfraction extends Document {
  caseId: number;
  infractionType: "BAN" | "KICK" | "MUTE" | "WARN";
  reason: string;
  moderatorId: string;
  duration?: number;
  createdAt: Date;
  updatedAt: Date;
}

interface IModlogs extends Document {
  guildId: string;
  userId: string;
  infractions: Types.DocumentArray<IInfraction>;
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

export default mongoose.models.Modlogs || mongoose.model<IModlogs>("Modlogs", modlogsSchema, "Modlogs");