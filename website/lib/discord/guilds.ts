import { headers } from "next/headers";
import { cache } from "react";
import { getAuth } from "../auth/auth";

export interface DiscordGuild {
  id: string;
  name: string;
  icon: string | null;
  owner: boolean;
  permissions: string;
}

export const getUserGuilds = cache(async (): Promise<DiscordGuild[]> => {
  const reqHeaders = await headers();
  const auth = await getAuth();
  const accounts = await auth.api.listUserAccounts({
    headers: reqHeaders,
  });

  const discordAccount = accounts.find((acc) => acc.providerId === "discord");
  if (!discordAccount) return [];

  const { accessToken } = await auth.api.getAccessToken({
    body: { accountId: discordAccount.id },
    headers: reqHeaders,
  });

  if (!accessToken) return [];

  const res = await fetch("https://discord.com/api/v10/users/@me/guilds", {
    headers: { Authorization: `Bearer ${accessToken}` },
    next: { revalidate: 60 },
  });

  if (!res.ok) {
    console.error("User guilds error:", res.status, await res.text());
    throw new Error("Failed to fetch user guilds from Discord");
  }

  return res.json();
});

export const getBotGuilds = cache(async (): Promise<DiscordGuild[]> => {
  const res = await fetch("https://discord.com/api/v10/users/@me/guilds", {
    headers: { Authorization: `Bot ${process.env["DISCORD_BOT_TOKEN"]}` },
    next: { revalidate: 60 },
  });

  if (!res.ok) {
    console.error("Bot guilds error:", res.status, await res.text());
    throw new Error("Failed to fetch bot guilds from Discord");
  }

  return res.json();
});

const MANAGE_GUILD = BigInt(0x20); // 32 (Manage Server permission)
const ADMINISTRATOR = BigInt(0x8); // 8 (Administrator permission)

export const getMutualGuilds = cache(async (): Promise<DiscordGuild[]> => {
  const [userGuilds, botGuilds] = await Promise.all([getUserGuilds(), getBotGuilds()]);

  const botGuildIds = new Set(botGuilds.map((guild) => guild.id));

  return userGuilds.filter((guild) => {
    const perms = BigInt(guild.permissions);
    const canManage =
      guild.owner ||
      (perms & MANAGE_GUILD) === MANAGE_GUILD ||
      (perms & ADMINISTRATOR) === ADMINISTRATOR;

    return canManage && botGuildIds.has(guild.id);
  });
});