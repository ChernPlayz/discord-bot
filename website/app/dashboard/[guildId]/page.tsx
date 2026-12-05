import { redirect } from "next/navigation";

export default async function DashboardGuildIdPage({ params }: PageProps<"/dashboard/[guildId]">) {
  const { guildId } = await params;
  redirect(`/dashboard/${guildId}/settings`);
}