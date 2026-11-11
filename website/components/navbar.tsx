"use client";

import { Gamepad2, LayoutDashboard, LogOut, Moon, Plus, Sun } from "lucide-react";
import { Button } from "./ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "./ui/avatar";
import { useTheme } from "next-themes";
import { DropdownMenu, DropdownMenuGroup, DropdownMenuLabel, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator } from "./ui/dropdown-menu";
import Link from "next/link";
import { authClient, useSession } from "@/lib/auth/auth-client";
import { useRouter } from "next/navigation";

export default function Navbar() {
  const { setTheme } = useTheme();
  const { data: session } = useSession();
  const router = useRouter();

  const handleDiscordLogin = async () => {
    await authClient.signIn.social({
      provider: "discord",
      callbackURL: "/servers", // Redirect to "/servers" after login successfully
    });
  };

  const handleSignOut = async () => {
    await authClient.signOut({
      fetchOptions: {
        onSuccess: () => {
          router.push("/") // Redirect to "/" after logout successfully
        },
      },
    });
  };

  return (
    <nav className="bg-(--bg-primary) text-(--text-primary) w-full flex justify-center items-center gap-2 px-16 py-4 border-b border-(--border-primary)">
      <Link href="/" className="flex gap-2 justify-center items-center mr-4 hover:text-(--accent-hover) active:text-(--accent-active) cursor-pointer transition-all">
        <Gamepad2 className="w-8 h-8"/>
        <span className="text-xl font-['Isometra']">Chern's Bot</span>
      </Link>
      <div className="flex gap-4 items-center justify-center text-center mr-auto text-md">
        <Link href="https://discord.com/oauth2/authorize?client_id=1562285651213291540&permissions=8&integration_type=0&scope=bot" target="_blank" className="flex justify-center items-center gap-1 hover:text-(--accent-hover) active:text-(--accent-active) transition-all">
          <Plus className="w-4 h-4" />
          <span>Invite</span>
        </Link>
        {session?.user && 
        <Link href="/dashboard" className="flex justify-center items-center gap-1 hover:text-(--accent-hover) active:text-(--accent-active) transition-all">
          <LayoutDashboard className="w-4 h-4" />
          <span>Dashboard</span>
        </Link>}
      </div>
      {session?.user
        ? (
          // Logged in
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
            <DropdownMenuContent align="end" className="w-45 p-2 rounded-xl bg-neutral-700 border border-neutral-700 text-white shadow-xl">
              <DropdownMenuGroup>
                <DropdownMenuLabel className="px-2 py-1.5 text-base font-semibold truncate">
                  {session.user.name}
                </DropdownMenuLabel>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleSignOut} className="cursor-pointer text-(--danger)">
                <LogOut className="w-4 h-4" />
                Sign Out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          )
        : (
          // Not logged in
          <Button 
            onClick={handleDiscordLogin} 
            className="text-lg text-black bg-(--accent-primary) p-4 cursor-pointer hover:bg-(--accent-hover) active:bg-(--accent-active)"
          >
            Login
          </Button>
          )
      }
      {/* Theme Toggle Dropdown */}
      <DropdownMenu>
        <DropdownMenuTrigger>
          <Button variant="outline" size="icon" className="cursor-pointer">
            <Sun className="h-[1.2rem] w-[1.2rem] scale-100 rotate-0 transition-all dark:scale-0 dark:-rotate-90" />
            <Moon className="absolute h-[1.2rem] w-[1.2rem] scale-0 rotate-90 transition-all dark:scale-100 dark:rotate-0" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={() => setTheme("light")} className="cursor-pointer">
            Light
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => setTheme("dark")} className="cursor-pointer">
            Dark
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => setTheme("system")} className="cursor-pointer">
            System
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </nav>
  )
}