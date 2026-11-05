import { ApplicationIntegrationType, ChannelType, ChatInputCommandInteraction, Client, InteractionContextType, PermissionFlagsBits, SlashCommandBuilder } from "discord.js";
import modlogsChannelSetup from "./subcmd-scripts/modlogs-channel-setup";
import modlogsChannelRemove from "./subcmd-scripts/modlogs-channel-remove";

const data = new SlashCommandBuilder()
  .setName("modlogs-channel")
  .setDescription("A modlogs channel for your server")
  .setIntegrationTypes(
    ApplicationIntegrationType.GuildInstall
  )
  .setContexts(
    InteractionContextType.Guild
  )
  .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
  .addSubcommand((subcmd) => 
    subcmd
      .setName("setup")
      .setDescription("Setup a modlogs channel to view moderation logs")
      .addChannelOption((option) =>
        option
          .setName("channel")
          .setDescription("The channel to send moderation logs in")
          .addChannelTypes(ChannelType.GuildText, ChannelType.GuildAnnouncement)
          .setRequired(true)
      )
  )
  .addSubcommand((subcmd) =>
    subcmd
      .setName("remove")
      .setDescription("Remove a modlogs channel")
      .addChannelOption((option) =>
        option
          .setName("channel")
          .setDescription("The modlogs channel to remove")
          .addChannelTypes(ChannelType.GuildText, ChannelType.GuildAnnouncement)
          .setRequired(true)
      )
  );

async function run(client: Client, interaction: ChatInputCommandInteraction) {
  const subcommand = interaction.options.getSubcommand();
  if (subcommand === "setup") await modlogsChannelSetup(interaction);
  if (subcommand === "remove") await modlogsChannelRemove(interaction);
}

export default { 
  data,
  run,
}