"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { UserPlus } from "lucide-react";
import Link from "next/link";
import { authApi } from "@/lib/api";

const schema = z.object({
  full_name: z.string().min(2, "Name must be at least 2 characters"),
  username: z.string().min(3).max(50).regex(/^[a-zA-Z0-9_-]+$/, "Letters, numbers, _ and - only"),
  email: z.string().email("Enter a valid email"),
  password: z.string()
    .min(8, "At least 8 characters")
    .regex(/[A-Z]/, "Must contain an uppercase letter")
    .regex(/[0-9]/, "Must contain a number"),
});
type Form = z.infer<typeof schema>;

export default function RegisterPage() {
  const router = useRouter();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<Form>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: Form) => {
    try {
      await authApi.register(data);
      toast.success("Account created! Please sign in.");
      router.push("/auth/login");
    } catch (err: any) {
      toast.error(err?.response?.data?.detail ?? "Registration failed");
    }
  };

  return (
    <div className="min-h-screen bg-bg flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-sm">
        <div className="flex items-center gap-3 mb-8 justify-center">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-accent to-info flex items-center justify-center">
            <svg width="20" height="20" viewBox="0 0 18 18" fill="none">
              <path d="M2 14L9 3l7 11H2z" fill="white" opacity=".9" />
              <path d="M6 14l3-5 3 5H6z" fill="white" opacity=".5" />
            </svg>
          </div>
          <div>
            <div className="text-lg font-bold text-text">RoofAI Hub</div>
            <div className="text-[10px] text-text-3 uppercase tracking-wider">Dataset Platform</div>
          </div>
        </div>

        <div className="card p-6">
          <h1 className="text-xl font-bold mb-1">Create account</h1>
          <p className="text-sm text-text-2 mb-6">Join your team on RoofAI Hub</p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="field">
              <label className="field-label">Full Name</label>
              <input {...register("full_name")} className="field-input" placeholder="Sarah Kim" />
              {errors.full_name && <span className="text-[11px] text-danger">{errors.full_name.message}</span>}
            </div>
            <div className="field">
              <label className="field-label">Username</label>
              <input {...register("username")} className="field-input" placeholder="sarah_k" />
              {errors.username && <span className="text-[11px] text-danger">{errors.username.message}</span>}
            </div>
            <div className="field">
              <label className="field-label">Email</label>
              <input {...register("email")} type="email" className="field-input" placeholder="sarah@example.com" />
              {errors.email && <span className="text-[11px] text-danger">{errors.email.message}</span>}
            </div>
            <div className="field">
              <label className="field-label">Password</label>
              <input {...register("password")} type="password" className="field-input" placeholder="••••••••" />
              {errors.password && <span className="text-[11px] text-danger">{errors.password.message}</span>}
            </div>

            <button type="submit" disabled={isSubmitting} className="btn-primary w-full justify-center">
              <UserPlus size={15} />
              {isSubmitting ? "Creating account…" : "Create account"}
            </button>
          </form>

          <p className="text-xs text-text-3 text-center mt-4">
            Already have an account?{" "}
            <Link href="/auth/login" className="text-accent-2 hover:underline">Sign in</Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
