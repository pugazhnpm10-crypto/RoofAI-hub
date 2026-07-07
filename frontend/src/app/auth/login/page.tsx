"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { Eye, EyeOff, LogIn } from "lucide-react";
import { useAuthStore } from "@/store/authStore";
import Link from "next/link";

const schema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(1, "Password required"),
});
type Form = z.infer<typeof schema>;

export default function LoginPage() {
  const router = useRouter();
  const { login, isLoading } = useAuthStore();
  const [showPw, setShowPw] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm<Form>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: Form) => {
    try {
      await login(data.email, data.password);
      toast.success("Welcome back!");
      router.push("/dashboard");
    } catch {
      toast.error("Invalid email or password");
    }
  };

  return (
    <div className="min-h-screen bg-bg flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-sm">
        {/* Logo */}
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
          <h1 className="text-xl font-bold mb-1">Sign in</h1>
          <p className="text-sm text-text-2 mb-6">Welcome back — sign in to your account</p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="field">
              <label className="field-label">Email</label>
              <input {...register("email")} type="email" className="field-input" placeholder="you@example.com" />
              {errors.email && <span className="text-[11px] text-danger">{errors.email.message}</span>}
            </div>

            <div className="field">
              <label className="field-label">Password</label>
              <div className="relative">
                <input
                  {...register("password")}
                  type={showPw ? "text" : "password"}
                  className="field-input pr-10"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPw(!showPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-text-3 hover:text-text"
                >
                  {showPw ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
              {errors.password && <span className="text-[11px] text-danger">{errors.password.message}</span>}
            </div>

            <div className="flex justify-end">
              <Link href="/auth/forgot-password" className="text-xs text-accent-2 hover:underline">Forgot password?</Link>
            </div>

            <button type="submit" disabled={isLoading} className="btn-primary w-full justify-center">
              <LogIn size={15} />
              {isLoading ? "Signing in…" : "Sign in"}
            </button>
          </form>

          <p className="text-xs text-text-3 text-center mt-4">
            Don't have an account?{" "}
            <Link href="/auth/register" className="text-accent-2 hover:underline">Create one</Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
