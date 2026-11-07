import Link from "next/link";
import { Button } from "@/components/ui/button";
import { House } from "lucide-react";

export default function NotFound() {
  return (
    <div className="h-full flex flex-col justify-center items-center bg-(--bg-primary) text-(--text-primary) p-16 text-center">
      <h1 className="font-['Isometra'] text-6xl mb-4 text-(--danger)">404</h1>
      <p className="text-xl mb-8 text-(--text-muted)">
        Oops! The page you are looking for doesn't exist or has been moved.
      </p>
      <Button className="bg-(--accent-primary) text-md text-black hover:bg-(--accent-hover)">
        <Link href="/" className="flex items-center gap-2">
          <House className="w-4 h-4" />
          Return Home
        </Link>
      </Button>
    </div>
  );
}