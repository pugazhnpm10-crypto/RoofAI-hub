"use client";
import { Users, UserPlus, Shield } from "lucide-react";
import { Card, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

const MOCK_USERS = [
  { id: 1, name: "Alex Johnson", email: "alex@roofai.com", role: "admin", status: "active", joined: "Jan 5, 2025" },
  { id: 2, name: "Maria Chen", email: "maria@roofai.com", role: "qa", status: "active", joined: "Jan 8, 2025" },
  { id: 3, name: "Jake Williams", email: "jake@roofai.com", role: "uploader", status: "active", joined: "Jan 10, 2025" },
  { id: 4, name: "Sarah Davis", email: "sarah@roofai.com", role: "viewer", status: "inactive", joined: "Jan 12, 2025" },
];

export default function UsersPage() {
  return (
    <div className="space-y-5 fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-text-primary">Users</h1>
          <p className="text-sm text-text-secondary mt-0.5">{MOCK_USERS.length} team members</p>
        </div>
        <Button size="sm" icon={<UserPlus size={13} />}>Invite User</Button>
      </div>
      <Card className="p-0 overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border bg-bg-elevated">
              {["User", "Email", "Role", "Status", "Joined", ""].map((h) => (
                <th key={h} className="text-left text-xs font-medium text-text-muted py-2.5 px-4">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {MOCK_USERS.map((u) => (
              <tr key={u.id} className="hover:bg-bg-hover/50 transition-colors group">
                <td className="py-3 px-4">
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-full bg-accent/20 flex items-center justify-center">
                      <span className="text-xs font-semibold text-accent">{u.name[0]}</span>
                    </div>
                    <span className="text-sm text-text-primary">{u.name}</span>
                  </div>
                </td>
                <td className="py-3 px-4 text-sm text-text-secondary">{u.email}</td>
                <td className="py-3 px-4"><Badge label={u.role} type="role" /></td>
                <td className="py-3 px-4">
                  <span className={`text-xs px-2 py-0.5 rounded-md ${u.status === "active" ? "text-green-400 bg-green-400/10" : "text-gray-400 bg-gray-400/10"}`}>
                    {u.status}
                  </span>
                </td>
                <td className="py-3 px-4 text-xs text-text-muted">{u.joined}</td>
                <td className="py-3 px-4">
                  <button className="opacity-0 group-hover:opacity-100 text-xs text-accent transition-all">Edit</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
