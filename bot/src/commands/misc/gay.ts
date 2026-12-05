import type { ChatInputCommandInteraction, Client } from "discord.js";
import {
  ApplicationIntegrationType,
  InteractionContextType,
  MessageFlags,
  SlashCommandBuilder,
} from "discord.js";

const data = new SlashCommandBuilder()
  .setName("gay")
  .setDescription("Rate how gay is the user")
  .setIntegrationTypes(
    ApplicationIntegrationType.GuildInstall,
    ApplicationIntegrationType.UserInstall,
  )
  .setContexts(InteractionContextType.Guild, InteractionContextType.PrivateChannel)
  .setDefaultMemberPermissions(null)
  .addUserOption((option) =>
    option.setName("user").setDescription("The user to rate gayness").setRequired(true),
  )
  .addIntegerOption((option) =>
    option.setName("max-percentage").setDescription("The maximum percentage for gayness"),
  );

async function run(_client: Client, interaction: ChatInputCommandInteraction) {
  const targetUser = interaction.options.getUser("user", true);
  const maxPercentage = interaction.options.getInteger("max-percentage");

  if (maxPercentage !== null && maxPercentage < 0) {
    await interaction.reply({
      content: "Gay percentage must be greater than 0%",
      flags: [MessageFlags.Ephemeral],
    });
    return;
  }

  const randPercentage = maxPercentage
    ? Math.floor(Math.random() * (maxPercentage + 1))
    : Math.floor(Math.random() * 101);

  await interaction.reply(`${targetUser} is ${randPercentage}% gay`);
}

export default {
  data,
  run,
};