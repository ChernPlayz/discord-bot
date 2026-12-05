import { House } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="min-h-[calc(100dvh-65px)] p-16 flex flex-col justify-center items-center bg-(--bg-primary) text-(--text-primary) text-center">
      <h1 className="font-['Isometra'] text-6xl mb-4 text-(--danger)">404</h1>
      <p className="text-xl mb-8 text-(--text-muted)">
        Oops! The page you are looking for doesn&apos;t exist or has been moved.
      </p>
      <Button className="bg-(--accent-primary) text-md text-black hover:bg-(--accent-hover) p-2 w-32 h-10 hover:translate-y-[-2px]">
        <Link
          href="/"
          className="flex items-center gap-2"
        >
          <House className="size-6" />
          <span className="text-lg">Home</span>
        </Link>
      </Button>
    </div>
  );
}