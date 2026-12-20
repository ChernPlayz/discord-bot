import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { GuildCookieSync } from "@/components/guild-cookie-sync";
import Sidebar from "@/components/sidebar";
import { getAuth } from "@/lib/auth/auth";
import { getMutualGuilds } from "@/lib/discord/guilds";

function DashboardSkeleton() {
  return (
    <>
      {/* Sidebar skeleton */}
      <aside className="bg-(--bg-secondary) w-64 shrink-0 min-h-[calc(100dvh-65px)] border-r border-(--border-primary) flex flex-col">
        <div className="h-16 border-b border-(--border-primary) px-4 flex items-center gap-2.5">
          <div className="size-8 rounded-full bg-(--card-secondary) animate-pulse" />
          <div className="h-4 w-32 rounded bg-(--card-secondary) animate-pulse" />
        </div>
        <hr className="border-(--border-primary)" />
        <div className="p-6 flex flex-col gap-2">
          <div className="min-h-8 w-full rounded bg-(--card-secondary)/60 animate-pulse" />
          <div className="min-h-8 w-full rounded bg-(--card-secondary)/60 animate-pulse" />
        </div>
      </aside>

      {/* Main content skeleton */}
      <main className="bg-(--bg-primary) flex-1 p-6">
        <div className="h-8 w-48 rounded bg-(--card-secondary) animate-pulse mb-4" />
        <div className="h-40 w-full rounded bg-(--card-secondary)/60 animate-pulse" />
      </main>
    </>
  );
}

async function DashboardShell({ children, params }: LayoutProps<"/dashboard/[guildId]">) {
  const reqHeaders = await headers();
  const auth = await getAuth();
  const session = await auth.api.getSession({
    headers: reqHeaders,
  });

  if (!session) redirect("/login");

  const { guildId } = await params;
  const mutualGuilds = await getMutualGuilds();
  const currentGuild = mutualGuilds.find((guild) => guild.id === guildId);

  if (!currentGuild) redirect("/servers");

  return (
    <>
      <GuildCookieSync guildId={guildId} />
      <Sidebar
        currentGuild={currentGuild}
        mutualGuilds={mutualGuilds}
      />
      <main className="bg-(--bg-primary) flex-1 p-8">{children}</main>
    </>
  );
}

export default async function DashboardLayout({
  children,
  params,
}: LayoutProps<"/dashboard/[guildId]">) {
  return (
    <div className="flex flex-row">
      <Suspense fallback={<DashboardSkeleton />}>
        <DashboardShell params={params}>{children}</DashboardShell>
      </Suspense>
    </div>
  );
}