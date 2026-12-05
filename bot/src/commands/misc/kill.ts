import type { ChatInputCommandInteraction, Client } from "discord.js";
import {
  ApplicationIntegrationType,
  InteractionContextType,
  SlashCommandBuilder,
} from "discord.js";

const data = new SlashCommandBuilder()
  .setName("kill")
  .setDescription("Kill a user")
  .setIntegrationTypes(
    ApplicationIntegrationType.GuildInstall,
    ApplicationIntegrationType.UserInstall,
  )
  .setContexts(InteractionContextType.Guild, InteractionContextType.PrivateChannel)
  .setDefaultMemberPermissions(null)
  .addUserOption((option) =>
    option.setName("user").setDescription("The user to kill").setRequired(true),
  );

async function run(_client: Client, interaction: ChatInputCommandInteraction) {
  const targetUser = interaction.options.getUser("user", true);

  await interaction.reply(`${targetUser} has been killed by ${interaction.user}`);
}

export default {
  data,
  run,
};