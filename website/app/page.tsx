import { Plus } from "lucide-react";
import FeatureCard from "@/components/feature-card";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-(--bg-primary) text-(--text-primary)">
      {/* Hero Section */}
      <section className="min-h-[calc(100dvh-65px)] p-6 md:p-16 bg-linear-to-r from-(--bg-primary) to-(--bg-secondary) border-b border-(--border-primary) flex flex-col justify-center items-center text-center">
        {/* Dots */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(var(--border-primary)_1.5px,transparent_1.5px)] bg-size-[24px_24px] opacity-65 z-0"
        />
        {/* Center Spotlight Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[300px] md:w-[700px] md:h-[400px] rounded-full bg-gray-400/25 dark:bg-white/10 blur-[120px] z-0"
        />
        {/* Main Content */}
        <div className="z-10">
          <div className="flex flex-col justify-center items-center font-['Isometra'] text-6xl leading-normal mb-4">
            <span className="flex gap-4 justify-center items-center">
              <span>A</span>
              <span className="text-(--blurple)">Discord</span>
              <span>bot</span>
            </span>
            <span className="flex gap-4 justify-center items-center">
              <span>made by</span>
              <span className="text-(--accent-primary)">Chern</span>
            </span>
          </div>
          <p className="max-w-xl text-base sm:text-lg text-(--text-muted) mb-10 leading-relaxed">
            Level up your server with effortless moderation, fun mini-games, and custom commands,
            all managed from one simple dashboard.
          </p>
          <div className="flex justify-center items-center gap-6">
            <Button className="bg-(--blurple) hover:bg-(--blurple)/90 active:bg-(--blurple)/80 text-white font-semibold text-base border border-transparent hover:border-(--accent-hover) hover:border-4 rounded-xl shadow-lg shadow-(--blurple)/25 hover:scale-105 transition-all duration-200 cursor-pointer w-44 h-12">
              <Plus className="w-5 h-5" />
              Add to server
            </Button>
            <Button className="bg-(--bg-secondary)/60 hover:bg-(--accent-primary)/15 active:bg-(--accent-primary)/25 text-(--text-primary) font-semibold text-base border-2 border-(--accent-primary) rounded-xl hover:scale-105 transition-all duration-200 cursor-pointer w-44 h-12">
              <Plus className="w-5 h-5 text-(--accent-primary)" />
              Get started
            </Button>
          </div>
        </div>
      </section>
      {/* Features Section */}
      <section className="p-20 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 border-b border-(--border-primary)">
        <FeatureCard
          img="/feat-pics/feat-pic-1.png"
          title="Fun commands"
          desc="This bot includes some fun commands to play with"
        />
        <FeatureCard
          img="/feat-pics/feat-pic-2.png"
          title="Moderation commands"
          desc="U can kick, ban, warn, mute members and also see the modlogs"
        />
        <FeatureCard
          img="/feat-pics/feat-pic-3.png"
          title="Multiplayer commands"
          desc="For example playing rock paper scissors with others"
        />
      </section>
      {/* Footer */}
      <footer className="bg-(--bg-secondary) p-8">
        <div className="container mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-sm">
          <p>&copy; 2026 Chern&apos;s Bot. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <Link
              href="https://discord.com/oauth2/authorize?client_id=1562285651213291540&permissions=8&integration_type=0&scope=bot"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-(--text-primary) transition-colors"
            >
              Invite Bot
            </Link>
            <Link
              href="/dashboard"
              className="hover:text-(--text-primary) transition-colors"
            >
              Dashboard
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}