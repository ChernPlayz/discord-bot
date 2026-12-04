import path from "node:path";
import { Client, IntentsBitField } from "discord.js";
import dotenv from "dotenv";
import express from "express";
import eventHandler from "./handlers/eventHandler";
import connectDB from "./lib/db";

dotenv.config({ path: path.resolve(__dirname, "../.env.local") });

const client = new Client({
  intents: [
    IntentsBitField.Flags.Guilds,
    IntentsBitField.Flags.GuildMembers,
    IntentsBitField.Flags.GuildMessages,
    IntentsBitField.Flags.MessageContent,
  ],
});

const app = express();
const PORT = process.env["PORT"] || 3001;

app.get("/", (_req, res) => {
  res.json({
    success: "Discord bot recevied request successfully!",
  });
});

app.listen(PORT, () => {
  console.log(`Listening on port ${PORT}: https://localhost:${PORT}`);
});

void (async (): Promise<void> => {
  try {
    await connectDB();
    console.log("Connected to DB");

    eventHandler(client);

    await client.login(process.env["DISCORD_BOT_TOKEN"]);
  } catch (error) {
    console.error(`Error: ${error}`);
  }
})();