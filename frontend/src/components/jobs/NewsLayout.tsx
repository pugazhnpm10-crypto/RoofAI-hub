"use client";

import { motion } from "framer-motion";
import type { JobAvailability } from "@/types";

interface NewsLayoutProps {
  availability: JobAvailability;
  files?: JobFile[];
  jobId: string;
}

interface CellProps {
  label: string;
  direction: string;
  available: boolean;
  thumbnail?: string | null;
  isCenter?: boolean;
}

function Cell({
  label,
  direction,
  available,
  thumbnail,
  isCenter,
}: CellProps) {
  const icons: Record<string, string> = {
    N: "⬆", E: "➡", W: "⬅", S: "⬇", OH: "🔝",
  };

  return (
    <motion.div
      whileHover={available ? { scale: 1.02 } : {}}
      className={`
        rounded-xl p-3 text-center flex flex-col items-center justify-center gap-1.5 min-h-[90px] cursor-pointer transition-colors
        ${isCenter ? "bg-accent/10 border-2 border-accent/40" : ""}
        ${!isCenter && available ? "bg-bg-4 border border-success/50 hover:border-success" : ""}
        ${!available ? "bg-danger/3 border border-danger/20" : ""}
        ${!isCenter && available ? "" : ""}
      `}
    >
      {thumbnail ? (
        <img
          src={thumbnail}
          alt={label}
          className="w-full h-16 object-cover rounded-lg"
        />
      ) : (
        <span className="text-xl">{icons[direction]}</span>
      )}
      <span className={`text-[11px] font-semibold uppercase tracking-wider ${
        isCenter ? "text-accent-2" : available ? "text-text" : "text-danger"
      }`}>
        {label}
      </span>
      <span className={`text-[10px] ${available ? "text-success" : "text-danger"}`}>
        {available ? "✓ Available" : "Missing"}
      </span>
    </motion.div>
  );
}

export function NewsLayout({ availability, files }: NewsLayoutProps) {

  const getThumbnail = (category: string) => {
    const file = files?.find((f) => f.category === category);

    if (!file) return null;

    return `http://localhost:8000/files/${
      file.thumbnail_path ?? file.stored_path
    }`;
  };

  return (
    <div>
      <h3 className="text-sm font-semibold mb-3">NEWS Layout — Directional Views</h3>
      <div className="grid grid-cols-3 gap-2">
        {/* Row 1: empty, North, empty */}
        <div />
        <Cell
          label="North"
          direction="N"
          available={availability.north}
          thumbnail={getThumbnail("north")}
        />
        <div />

        {/* Row 2: West, Overhead, East */}
        <Cell
          label="West"
          direction="W"
          available={availability.west}
          thumbnail={getThumbnail("west")}
        />
        <Cell
          label="Overhead"
          direction="OH"
          available={availability.overhead}
          thumbnail={getThumbnail("overhead")}
          isCenter
        />
        <Cell
          label="East"
          direction="E"
          available={availability.east}
          thumbnail={getThumbnail("east")}
        />

        {/* Row 3: empty, South, empty */}
        <div />
        <Cell
          label="South"
          direction="S"
          available={availability.south}
          thumbnail={getThumbnail("south")}
        />
        <div />
      </div>
    </div>
  );
}
