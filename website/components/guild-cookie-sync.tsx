"use client";

import { useEffect } from "react";

interface GuildCookieSyncProps {
  guildId: string;
}

export function GuildCookieSync({ guildId }: GuildCookieSyncProps) {
  useEffect(() => {
    const maxAge = 60 * 60 * 24 * 30; // 30 days
    const secure = window.location.protocol === "https:" ? "; Secure" : "";

    document.cookie = `lastGuildId=${encodeURIComponent(guildId)}; path=/; max-age=${maxAge}; SameSite=Lax${secure}`;
  }, [guildId]);

  return null;
}