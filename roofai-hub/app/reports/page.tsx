"use client";
import { Card } from "@/components/ui/Card";
import { Construction } from "lucide-react";

export default function Page() {
  return (
    <div className="space-y-5 fade-in">
      <h1 className="text-xl font-semibold text-text-primary capitalize">Section</h1>
      <Card className="py-24 text-center">
        <Construction size={36} className="mx-auto mb-4 text-text-muted opacity-40" />
        <p className="text-sm font-medium text-text-primary mb-1">Coming Soon</p>
        <p className="text-xs text-text-muted">This section is under active development.</p>
      </Card>
    </div>
  );
}
