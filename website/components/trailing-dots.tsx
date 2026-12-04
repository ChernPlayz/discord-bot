"use client";

import { useEffect, useState } from "react";

export default function TrailingDots({ interval = 500 }: { interval?: number }) {
  const [dots, setDots] = useState(".");

  useEffect(() => {
    const timer = setInterval(() => {
      setDots((prev) => (prev.length >= 3 ? "." : prev + "."));
    }, interval);

    return () => clearInterval(timer);
  }, [interval]);

  return <span className="text-left">{dots}</span>;
}