import type { Client, ChatInputCommandInteraction, SlashCommandBuilder } from "discord.js";
import { MessageFlags } from "discord.js";
import { devs, testServer } from "@/../config.json";
import getLocalCommands from "@/utils/getLocalCommands";

interface LocalCommand {
  data: SlashCommandBuilder;
  run: (client: Client, interaction: ChatInputCommandInteraction) => Promise<void> | void;
  deleted?: boolean;
  devOnly?: boolean;
  testOnly?: boolean;
}

// Slash commands
const localCommands: LocalCommand[] = getLocalCommands();

export default async (client: Client, interaction: ChatInputCommandInteraction): Promise<void> => {
  // Check if it's a slash cmd
  if (!interaction.isChatInputCommand()) return;

  try {
    const commandObject = localCommands.find((cmd) => cmd.data.name === interaction.commandName);

    if (!commandObject) return;

    // if cmd have devOnly: true
    if (commandObject.devOnly) {
      if (!devs.includes(interaction.user.id)) {
        await interaction.reply({
          content: "Only devs are allowed to run this command",
          flags: [MessageFlags.Ephemeral],
        });
        return;
      }
    }

    // if cmd have testOnly: true
    if (commandObject.testOnly) {
      if (interaction.guild?.id !== testServer) {
        await interaction.reply({
          content: "This command cannot be run here",
          flags: [MessageFlags.Ephemeral],
        });
        return;
      }
    }

    await commandObject.run(client, interaction);
  } catch (error) {
    console.error(`There was an errror running command "/${interaction.commandName}": ${error}`);
  }
};