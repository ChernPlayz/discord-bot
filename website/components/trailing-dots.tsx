"use client";

import { useEffect, useState } from "react";

export default function TrailingDots({ interval = 500 }: { interval?: number }) {
  const [dots, setDots] = useState(".");

  useEffect(() => {
    const timer = setTimeout(() => {
      setDots((prev) => (prev.length >= 3 ? "." : prev + "."));
    }, interval);

    return () => clearTimeout(timer);
  }, [dots, interval]);

  return (
    <span className="text-left">
      {dots}
    </span>
  )
}