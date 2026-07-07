"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { UserPlus, Trash2, Shield, ShieldOff, Search } from "lucide-react";
import toast from "react-hot-toast";
import { Topbar } from "@/components/layout/Topbar";
import { usersApi } from "@/lib/api";
import { formatRelative, formatBytes } from "@/lib/utils";
import type { User } from "@/types";

const MOCK_USERS: User[] = [
  { id: 1, email: "sarah.k@roofai.com", username: "sarah_k", full_name: "Sarah K.", role: "admin", is_active: true, avatar_url: null, storage_used_bytes: 332748799795, created_at: new Date(Date.now() - 86400000 * 90).toISOString(), last_active_at: new Date(Date.now() - 7200000).toISOString() },
  { id: 2, email: "marcus.j@roofai.com", username: "marcus_j", full_name: "Marcus J.", role: "user", is_active: true, avatar_url: null, storage_used_bytes: 289910292685, created_at: new Date(Date.now() - 86400000 * 60).toISOString(), last_active_at: new Date(Date.now() - 18000000).toISOString() },
  { id: 3, email: "aisha.p@roofai.com", username: "aisha_p", full_name: "Aisha P.", role: "user", is_active: true, avatar_url: null, storage_used_bytes: 212603682406, created_at: new Date(Date.now() - 86400000 * 45).toISOString(), last_active_at: new Date(Date.now() - 86400000).toISOString() },
  { id: 4, email: "tom.r@roofai.com", username: "tom_r", full_name: "Tom R.", role: "user", is_active: true, avatar_url: null, storage_used_bytes: 177103710412, created_at: new Date(Date.now() - 86400000 * 30).toISOString(), last_active_at: new Date(Date.now() - 86400000).toISOString() },
  { id: 5, email: "diana.l@roofai.com", username: "diana_l", full_name: "Diana L.", role: "user", is_active: true, avatar_url: null, storage_used_bytes: 133143986790, created_at: new Date(Date.now() - 86400000 * 20).toISOString(), last_active_at: new Date(Date.now() - 86400000 * 2).toISOString() },
  { id: 6, email: "james.w@roofai.com", username: "james_w", full_name: "James W.", role: "user", is_active: false, avatar_url: null, storage_used_bytes: 94489280716, created_at: new Date(Date.now() - 86400000 * 10).toISOString(), last_active_at: new Date(Date.now() - 86400000 * 5).toISOString() },
];

export default function AdminUsersPage() {
  const qc = useQueryClient();
  const [search, setSearch] = useState("");

  const { data: users = MOCK_USERS } = useQuery<User[]>({
    queryKey: ["users"],
    queryFn: () => usersApi.list().then((r) => r.data),
    placeholderData: MOCK_USERS,
  });

  const toggleActive = useMutation({
    mutationFn: ({ id, is_active }: { id: number; is_active: boolean }) =>
      usersApi.update(id, { is_active }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["users"] }); toast.success("User updated"); },
  });

  const deleteUser = useMutation({
    mutationFn: (id: number) => usersApi.delete(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["users"] }); toast.success("User removed"); },
  });

  const filtered = users.filter((u) =>
    !search || u.full_name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  const admins = users.filter((u) => u.role === "admin").length;
  const active = users.filter((u) => u.is_active).length;

  return (
    <div className="flex flex-col">
      <Topbar title="Users" />
      <div className="p-5 space-y-5">

        {/* Stats */}
        <div className="grid grid-cols-4 gap-3">
          {[
            { label: "Total Users", value: users.length },
            { label: "Admins", value: admins },
            { label: "Active", value: active },
            { label: "Inactive", value: users.length - active },
          ].map(({ label, value }, i) => (
            <motion.div key={label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="card">
              <div className="text-[11px] text-text-3 uppercase tracking-wider mb-2">{label}</div>
              <div className="text-2xl font-bold">{value}</div>
            </motion.div>
          ))}
        </div>

        {/* Controls */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-bg-4 border border-border rounded-btn px-3 py-1.5 flex-1 max-w-xs">
            <Search size={13} className="text-text-3" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search users…"
              className="bg-transparent border-0 text-sm outline-none w-full text-text placeholder-text-3"
            />
          </div>
          <button className="btn-primary text-xs py-1.5 ml-auto">
            <UserPlus size={14} />
            Invite User
          </button>
        </div>

        {/* Table */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="card p-0 overflow-hidden">
          <table className="data-table">
            <thead>
              <tr>
                <th className="pl-4">User</th>
                <th>Role</th>
                <th>Jobs</th>
                <th>Storage</th>
                <th>Last Active</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((u) => (
                <tr key={u.id}>
                  <td className="pl-4">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-accent-3 text-white flex items-center justify-center text-xs font-bold flex-shrink-0">
                        {u.full_name.slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <div className="text-sm font-medium text-text">{u.full_name}</div>
                        <div className="text-[11px] text-text-3">{u.email}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className={`badge ${u.role === "admin" ? "badge-admin" : "badge-user"}`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="text-text-2 text-xs">— jobs</td>
                  <td className="text-text-3 text-xs">{formatBytes(u.storage_used_bytes)}</td>
                  <td className="text-text-3 text-xs">
                    {u.last_active_at ? formatRelative(u.last_active_at) : "Never"}
                  </td>
                  <td>
                    <span className={`text-xs font-medium flex items-center gap-1 ${u.is_active ? "text-success" : "text-text-3"}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${u.is_active ? "bg-success" : "bg-border-2"}`} />
                      {u.is_active ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => toggleActive.mutate({ id: u.id, is_active: !u.is_active })}
                        className="btn-secondary text-[11px] py-1 px-2 gap-1"
                        title={u.is_active ? "Deactivate" : "Activate"}
                      >
                        {u.is_active ? <ShieldOff size={11} /> : <Shield size={11} />}
                      </button>
                      <button
                        onClick={() => {
                          if (confirm(`Remove ${u.full_name}?`)) deleteUser.mutate(u.id);
                        }}
                        className="btn-secondary text-[11px] py-1 px-2 text-danger border-danger/20 hover:bg-danger/10"
                      >
                        <Trash2 size={11} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </motion.div>

      </div>
    </div>
  );
}
