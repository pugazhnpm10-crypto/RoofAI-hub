"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, SlidersHorizontal, Upload, Plus, Bell } from "lucide-react";
import { motion } from "framer-motion";

interface TopbarProps {
  title: string;
}

export function Topbar({ title }: TopbarProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/jobs?search=${encodeURIComponent(query)}`);
    }
  };

  return (
    <header className="h-14 bg-bg-2 border-b border-border flex items-center px-5 gap-3 flex-shrink-0">
      <h1 className="text-base font-semibold text-text flex-1">{title}</h1>

      {/* Search */}
      <form onSubmit={handleSearch} className="flex items-center gap-2 bg-bg-4 border border-border rounded-btn px-3 py-1.5 w-60">
        <Search size={13} className="text-text-3 flex-shrink-0" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search jobs, addresses, IDs…"
          className="bg-transparent border-0 text-sm text-text placeholder-text-3 outline-none w-full"
        />
      </form>

      <button className="btn-secondary text-xs py-1.5 px-3">
        <SlidersHorizontal size={13} />
        Filter
      </button>

      <button
        onClick={() => router.push("/upload")}
        className="btn-secondary text-xs py-1.5 px-3"
      >
        <Upload size={13} />
        Upload
      </button>

      <button
        onClick={() => router.push("/notifications")}
        className="relative btn-secondary py-1.5 px-2"
        title="Notifications"
      >
        <Bell size={15} />
        <span className="absolute -top-1 -right-1 w-4 h-4 bg-danger text-white text-[9px] rounded-full flex items-center justify-center font-bold">
          4
        </span>
      </button>

      <motion.button
        whileTap={{ scale: 0.96 }}
        onClick={() => router.push("/jobs/new")}
        className="btn-primary text-xs py-1.5 px-3"
      >
        <Plus size={14} />
        New Job
      </motion.button>
    </header>
  );
}
