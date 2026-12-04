import type { ChatInputCommandInteraction, Client } from "discord.js";
import {
  ApplicationIntegrationType,
  ChannelType,
  InteractionContextType,
  PermissionFlagsBits,
  SlashCommandBuilder,
} from "discord.js";
import darkHistoryChannelRemove from "@/commands/darkHistory/subcmd-scripts/darkHistory-channel-remove";
import darkHistoryChannelSetup from "@/commands/darkHistory/subcmd-scripts/darkHistory-channel-setup";
import darkHistoryLogsChannelRemove from "@/commands/darkHistory/subcmd-scripts/darkHistoryLogs-channel-remove";
import darkHistoryLogsChannelSetup from "@/commands/darkHistory/subcmd-scripts/darkHistoryLogs-channel-setup";

const data = new SlashCommandBuilder()
  .setName("dark-history-config")
  .setDescription("Config dark history")
  .setIntegrationTypes(ApplicationIntegrationType.GuildInstall)
  .setContexts(InteractionContextType.Guild)
  .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
  .addSubcommandGroup((group) =>
    group
      .setName("channel")
      .setDescription("A dark history channel")
      .addSubcommand((subcmd) =>
        subcmd
          .setName("setup") // /dark-history-config channel setup
          .setDescription("Setup a dark history channel")
          .addChannelOption((option) =>
            option
              .setName("channel")
              .setDescription("The channel to send the dark history to")
              .addChannelTypes(ChannelType.GuildText)
              .setRequired(true),
          ),
      )
      .addSubcommand((subcmd) =>
        subcmd
          .setName("remove") // /dark-history-config channel remove
          .setDescription("Remove a dark history channel")
          .addChannelOption((option) =>
            option
              .setName("channel")
              .setDescription("The dark history channel to remove")
              .addChannelTypes(ChannelType.GuildText)
              .setRequired(true),
          ),
      ),
  )
  .addSubcommandGroup((group) =>
    group
      .setName("logs")
      .setDescription("A dark history logging channel")
      .addSubcommand((subcmd) =>
        subcmd
          .setName("setup") // /dark-history-config logs setup
          .setDescription("Setup a dark history logs channel")
          .addChannelOption((option) =>
            option
              .setName("channel")
              .setDescription("The channel to send the dark history logs to")
              .addChannelTypes(ChannelType.GuildText)
              .setRequired(true),
          ),
      )
      .addSubcommand((subcmd) =>
        subcmd
          .setName("remove") // /dark-history-config logs remove
          .setDescription("Remove a dark history logs channel")
          .addChannelOption((option) =>
            option
              .setName("channel")
              .setDescription("The dark history logs channel to remove")
              .addChannelTypes(ChannelType.GuildText)
              .setRequired(true),
          ),
      ),
  );

async function run(_client: Client, interaction: ChatInputCommandInteraction) {
  const subcmdGroup = interaction.options.getSubcommandGroup(false);
  const subcmd = interaction.options.getSubcommand();

  if (subcmdGroup === "channel") {
    if (subcmd === "setup") await darkHistoryChannelSetup(interaction);
    if (subcmd === "remove") await darkHistoryChannelRemove(interaction);
  }

  if (subcmdGroup === "logs") {
    if (subcmd === "setup") await darkHistoryLogsChannelSetup(interaction);
    if (subcmd === "remove") await darkHistoryLogsChannelRemove(interaction);
  }
}

export default {
  data,
  run,
};