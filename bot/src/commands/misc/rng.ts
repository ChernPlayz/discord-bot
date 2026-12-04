import type { ChatInputCommandInteraction, Client } from "discord.js";
import {
  ApplicationIntegrationType,
  InteractionContextType,
  MessageFlags,
  SlashCommandBuilder,
} from "discord.js";

const data = new SlashCommandBuilder()
  .setName("rng")
  .setDescription("Random generate a number")
  .setIntegrationTypes(
    ApplicationIntegrationType.GuildInstall,
    ApplicationIntegrationType.UserInstall,
  )
  .setContexts(
    InteractionContextType.Guild,
    InteractionContextType.BotDM,
    InteractionContextType.PrivateChannel,
  )
  .setDefaultMemberPermissions(null)
  .addIntegerOption((option) =>
    option
      .setName("lowest_num")
      .setDescription("The lowest integer to be generated")
      .setRequired(true),
  )
  .addIntegerOption((option) =>
    option
      .setName("highest_num")
      .setDescription("The highest integer to be generated")
      .setRequired(true),
  );

async function run(_client: Client, interaction: ChatInputCommandInteraction) {
  const lowestNum = interaction.options.getInteger("lowest_num", true);
  const highestNum = interaction.options.getInteger("highest_num", true);

  if (lowestNum > highestNum) {
    await interaction.reply({
      content: "Lowest number value cannot be larger than highest number",
      flags: [MessageFlags.Ephemeral],
    });
    return;
  }

  const randNum = lowestNum + Math.floor(Math.random() * (highestNum - lowestNum + 1));
  await interaction.reply(`${randNum}`);
}

export default {
  data,
  run,
};