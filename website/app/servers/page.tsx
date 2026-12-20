import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

import { headers } from "next/headers";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import TrailingDots from "@/components/trailing-dots";
import { Button } from "@/components/ui/button";
import { getAuth } from "@/lib/auth/auth";
import { getMutualGuilds } from "@/lib/discord/guilds";

function getGuildIconUrl(guild: { id: string; icon: string | null }) {
  if (!guild.icon) return undefined;
  const ext = guild.icon.startsWith("a_") ? "gif" : "png";
  return `https://cdn.discordapp.com/icons/${guild.id}/${guild.icon}.${ext}`;
}

function getInitials(name: string) {
  return name
    .split(" ")
    .map((word) => word[0])
    .join("")
    .slice(0, 3)
    .toUpperCase();
}

function ServersPageSkeleton() {
  return (
    <div className="min-h-[calc(100dvh-65px)] p-16 flex justify-center items-center bg(--bg-primary)">
      <p className="text-center text-2xl">
        Loading servers
        <TrailingDots />
      </p>
    </div>
  );
}

async function ServersPageShell() {
  const reqHeaders = await headers();
  const auth = await getAuth();
  const session = await auth.api.getSession({
    headers: reqHeaders,
  });

  if (!session) redirect("/login");

  const mutualGuilds = await getMutualGuilds();

  if (mutualGuilds.length === 0) {
    return (
      <div className="flex flex-col justify-center items-center gap-6 bg-(--card-secondary) rounded-2xl p-8">
        <p className="text-center text-4xl">No servers found!</p>
        <Link href="https://tinyurl.com/chernbot">
          <Button className="bg-(--blurple) cursor-pointer p-6 transition-all hover:translate-y-[-2px]">
            <Image
              src="/discord.svg"
              alt="Discord logo"
              width={24}
              height={24}
            />
            <span className="text-lg font-semibold">Invite bot</span>
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <main className="flex flex-1 flex-col w-full justify-center items-center">
      <p className="text-center my-8 text-4xl">Select a server:</p>
      <ul className="flex flex-wrap justify-center items-center gap-6 bg-(--card-secondary) w-full rounded-2xl p-8">
        {mutualGuilds.map((guild) => (
          <li
            key={guild.id}
            className="w-24"
          >
            <Link
              href={`/dashboard/${guild.id}/settings`}
              title={guild.name}
              className="group flex flex-col items-center gap-2 text-center"
            >
              <Avatar className="size-24 border border-(--border-primary) transition-all group-hover:opacity-80 group-hover:border-(--accent-primary) group-hover:border-4">
                <AvatarImage
                  src={getGuildIconUrl(guild)}
                  alt={guild.name}
                />
                <AvatarFallback className="text-sm font-semibold">
                  {getInitials(guild.name)}
                </AvatarFallback>
              </Avatar>
              <p className="w-full truncate text-sm font-medium">{guild.name}</p>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}

export default function ServersPage() {
  return (
    <div className="min-h-[calc(100dvh-65px)] p-16 bg-(--bg-primary)">
      <Suspense fallback={<ServersPageSkeleton />}>
        <ServersPageShell />
      </Suspense>
    </div>
  );
}