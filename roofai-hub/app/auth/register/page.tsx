"use client";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import { Mail, Lock, User, Building2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { authService } from "@/services/auth";
import Link from "next/link";

const schema = z.object({
  full_name: z.string().min(2, "At least 2 characters"),
  email: z.string().email("Invalid email"),
  password: z.string().min(8, "At least 8 characters"),
  confirm: z.string(),
}).refine((d) => d.password === d.confirm, {
  message: "Passwords don't match",
  path: ["confirm"],
});

type FormData = z.infer<typeof schema>;

export default function RegisterPage() {
  const router = useRouter();

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    try {
      await authService.register({
        email: data.email,
        password: data.password,
        full_name: data.full_name,
      });
      toast.success("Account created! Please sign in.");
      router.push("/auth/login");
    } catch {
      toast.error("Registration failed. Email may already be in use.");
    }
  };

  return (
    <div className="min-h-screen bg-bg-base flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-[linear-gradient(rgba(99,102,241,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(99,102,241,0.03)_1px,transparent_1px)] bg-[size:64px_64px]" />

      <div className="relative w-full max-w-sm">
        <div className="flex items-center gap-3 mb-8 justify-center">
          <div className="w-10 h-10 bg-accent rounded-xl flex items-center justify-center shadow-lg shadow-accent/30">
            <Building2 size={20} className="text-white" />
          </div>
          <span className="text-lg font-bold text-text-primary">RoofAI Hub</span>
        </div>

        <div className="bg-bg-surface border border-border rounded-2xl p-6 shadow-2xl">
          <div className="mb-6">
            <h1 className="text-lg font-semibold text-text-primary">Create account</h1>
            <p className="text-sm text-text-secondary mt-1">Join the platform</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input
              {...register("full_name")}
              label="Full name"
              placeholder="Jane Smith"
              icon={<User size={14} />}
              error={errors.full_name?.message}
            />
            <Input
              {...register("email")}
              label="Email"
              type="email"
              placeholder="you@company.com"
              icon={<Mail size={14} />}
              error={errors.email?.message}
            />
            <Input
              {...register("password")}
              label="Password"
              type="password"
              placeholder="Min. 8 characters"
              icon={<Lock size={14} />}
              error={errors.password?.message}
            />
            <Input
              {...register("confirm")}
              label="Confirm password"
              type="password"
              placeholder="Repeat password"
              icon={<Lock size={14} />}
              error={errors.confirm?.message}
            />

            <Button type="submit" className="w-full" loading={isSubmitting}>
              Create account
            </Button>
          </form>

          <p className="mt-4 text-center text-xs text-text-muted">
            Already have an account?{" "}
            <Link href="/auth/login" className="text-accent hover:text-accent-hover transition-colors">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
