import type { Client, Message } from "discord.js";

export default async (_client: Client, msg: Message) => {
  if (msg.author.bot) return;

  if (msg.content === "Hi! :D") {
    await msg.reply(`Hi, ${msg.author}!`);
  }
};