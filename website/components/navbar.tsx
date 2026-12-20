"use client";

import {
  Gamepad2,
  LayoutDashboard,
  LogOut,
  MonitorCog,
  Moon,
  Plus,
  Server,
  Sun,
} from "lucide-react";
import { useTheme } from "next-themes";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/auth/auth-client";
import { Avatar, AvatarImage, AvatarFallback } from "./ui/avatar";
import { Button } from "./ui/button";
import {
  DropdownMenu,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "./ui/dropdown-menu";

export default function Navbar() {
  const { setTheme } = useTheme();
  const { data: session } = useSession();
  const router = useRouter();

  return (
    <nav className="bg-(--bg-secondary) text-(--text-primary) w-full flex justify-center items-center gap-2 px-16 py-4 border-b border-(--border-primary) sticky top-0 z-50">
      <Link
        href="/"
        className="flex gap-2 justify-center items-center mr-4 hover:text-(--accent-hover) active:text-(--accent-active) cursor-pointer transition-all"
      >
        <Gamepad2 className="w-8 h-8" />
        <span className="text-xl font-['Isometra']">Chern&apos;s Bot</span>
      </Link>
      <div className="flex gap-4 items-center justify-center text-center mr-auto text-md">
        <Link
          href="https://discord.com/oauth2/authorize?client_id=1562285651213291540&permissions=8&integration_type=0&scope=bot"
          target="_blank"
          className="flex justify-center items-center gap-1 hover:text-(--accent-hover) active:text-(--accent-active) transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Invite</span>
        </Link>
        {session?.user && (
          <Link
            href="/dashboard"
            className="flex justify-center items-center gap-1 hover:text-(--accent-hover) active:text-(--accent-active) transition-all"
          >
            <LayoutDashboard className="w-4 h-4" />
            <span>Dashboard</span>
          </Link>
        )}
      </div>
      {session?.user ? (
        // Logged in
        <>
          {/* PFP */}
          <DropdownMenu>
            <DropdownMenuTrigger>
              <Avatar className="cursor-pointer hover:opacity-80 transition-all">
                <AvatarImage
                  src={session.user.image || "#"}
                  alt={session.user.name || "User"}
                  className="border-2 border-black rounded-full"
                />
                <AvatarFallback>{session.user.name?.charAt(0) || "?"}</AvatarFallback>
              </Avatar>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="w-45 p-2 rounded-xl bg-(--bg-secondary) border border-(--border-primary) text-(--text-primary) shadow-xl"
            >
              <DropdownMenuGroup>
                <DropdownMenuLabel className="flex flex-col px-2 py-1.5">
                  <span className="text-base font-semibold truncate">{session.user.name}</span>
                  {session.user.username && (
                    <span className="text-xs font-normal text-neutral-400 truncate">
                      @{session.user.username}
                    </span>
                  )}
                </DropdownMenuLabel>
              </DropdownMenuGroup>
              <DropdownMenuSeparator className="bg-(--border-primary)" />
              <DropdownMenuGroup className="flex flex-col gap-1 mt-2">
                <DropdownMenuItem
                  onClick={() => router.push("/servers")}
                  className="cursor-pointer text-(--text-primary) hover:bg-(--bg-hover) active:bg-(--bg-active)"
                >
                  <Server className="w-4 h-4" />
                  Servers
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => router.push("/logout")}
                  className="cursor-pointer text-(--danger) hover:bg-(--bg-hover) active:bg-(--bg-active)"
                >
                  <LogOut className="w-4 h-4" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </>
      ) : (
        // Not logged in
        <Button
          onClick={() => router.push("/login")}
          className="text-md text-white bg-(--blurple) border border-(--border-secondary) p-4 cursor-pointer hover:bg-(--bg-hover) active:bg-(--bg-active)"
        >
          <Image
            src="/discord.svg"
            alt="Discord logo"
            width={20}
            height={20}
          />
          <span>Login</span>
        </Button>
      )}
      {/* Theme Toggle Dropdown */}
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              variant="outline"
              size="icon"
              className="cursor-pointer"
            >
              <Sun className="h-[1.2rem] w-[1.2rem] scale-100 rotate-0 transition-all dark:scale-0 dark:-rotate-90" />
              <Moon className="absolute h-[1.2rem] w-[1.2rem] scale-0 rotate-90 transition-all dark:scale-100 dark:rotate-0" />
            </Button>
          }
        />
        <DropdownMenuContent
          align="end"
          className="w-20 p-2 rounded-xl bg-(--bg-secondary) border border-(--border-primary) text-(--text-primary) shadow-xl"
        >
          <DropdownMenuItem
            onClick={() => setTheme("light")}
            className="cursor-pointer text-(--text-primary) hover:bg-(--bg-hover) active:bg-(--bg-active)"
          >
            <Sun className="w-4 h-4" />
            Light
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => setTheme("dark")}
            className="cursor-pointer text-(--text-primary) hover:bg-(--bg-hover) active:bg-(--bg-active)"
          >
            <Moon className="w-4 h-4" />
            Dark
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => setTheme("system")}
            className="cursor-pointer text-(--text-primary) hover:bg-(--bg-hover) active:bg-(--bg-active)"
          >
            <MonitorCog className="w-4 h-4" />
            System
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </nav>
  );
}