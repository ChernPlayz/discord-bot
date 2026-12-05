import { Settings } from "lucide-react";
import Link from "next/link";
import type { DiscordGuild } from "@/lib/discord/guilds";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Button } from "./ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";

interface SidebarProps {
  currentGuild: DiscordGuild;
  mutualGuilds: DiscordGuild[];
}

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

export default function Sidebar({ currentGuild, mutualGuilds }: SidebarProps) {
  return (
    <aside className="bg-(--bg-secondary) w-64 shrink-0 min-h-[calc(100dvh-65px)] border-r border-(--border-primary) flex flex-col">
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              variant="ghost"
              className="cursor-pointer w-full h-16 rounded-none flex gap-2 justify-start items-center p-4 hover:bg-(--bg-hover) active:bg-(--bg-active)"
            >
              <div className="flex items-center gap-2 min-w-0">
                <Avatar className="size-8 shrink-0">
                  <AvatarImage
                    src={getGuildIconUrl(currentGuild)}
                    alt={currentGuild.name}
                  />
                  <AvatarFallback className="text-xs font-medium">
                    {getInitials(currentGuild.name)}
                  </AvatarFallback>
                </Avatar>
                <span className="truncate font-semibold text-sm text-(--text-primary)">
                  {currentGuild.name}
                </span>
              </div>
            </Button>
          }
        />
        <DropdownMenuContent
          className="w-62 bg-(--bg-secondary)"
          align="start"
        >
          <DropdownMenuGroup>
            <DropdownMenuLabel>
              <p className="text-lg font-semibold">Switch Server:</p>
            </DropdownMenuLabel>
            <ul className="flex flex-col gap-2 p-2">
              {mutualGuilds.map((guild) => (
                <li key={guild.id}>
                  <Link
                    href={`/dashboard/${guild.id}/settings`}
                    title={guild.name}
                    className="transition-all hover:bg-(--bg-hover) active:(--bg-active) flex justify-start items-center gap-2 text-left rounded-full"
                  >
                    <Avatar className="size-10 border">
                      <AvatarImage
                        src={getGuildIconUrl(guild)}
                        alt={guild.name}
                      />
                      <AvatarFallback className="text-sm font-semibold">
                        {getInitials(guild.name)}
                      </AvatarFallback>
                    </Avatar>
                    <span className="w-full truncate text-sm font-medium">{guild.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      <hr className="border-(--border-primary)" />
      <div className="p-6 flex flex-col gap-2">
        <Button
          variant="ghost"
          render={
            <Link
              href={`/dashboard/${currentGuild.id}/settings`}
              className="min-h-8 w-full flex justify-start items-center text-center gap-2 cursor-pointer hover:bg-(--bg-hover) active:bg-(--bg-active) transition-all"
            >
              <Settings className="w-10 h-10" />
              <span className="text-lg font-semibold">Settings</span>
            </Link>
          }
        />
      </div>
    </aside>
  );
}