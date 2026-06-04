"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CalendarDays, Eye, Lock, Mail, ShieldCheck, UsersRound } from "lucide-react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Logo } from "@/components/common/Logo";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuthStore } from "@/store/auth.store";

const loginSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(4, "Password is required")
});

type LoginValues = z.infer<typeof loginSchema>;

const features = [
  { icon: CalendarDays, title: "Resource Planning", description: "Optimize rooms, staff, and equipment with real-time visibility." },
  { icon: ShieldCheck, title: "Appointment Control", description: "Manage schedules, availability, and patient flow effortlessly." },
  { icon: UsersRound, title: "Compatibility Analysis", description: "Ensure the right match of patients, resources, and procedures." },
  { icon: Lock, title: "Role-Based Access", description: "Secure, structured access for every team member." }
];

export default function LoginPage() {
  const router = useRouter();
  const login = useAuthStore((state) => state.login);
  const form = useForm<LoginValues>({ resolver: zodResolver(loginSchema), defaultValues: { email: "admin@medicalcore.com", password: "Admin123*" } });

  const onSubmit = async (values: LoginValues) => {
    try {
      await login(values);
      router.replace("/dashboard");
    } catch {
      toast.error("Could not sign in. Verify that the API is running, CORS is configured, and your credentials are correct.");
    }
  };


  return (
    <main className="min-h-screen bg-background p-4 lg:p-8">
      <div className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-[1500px] overflow-hidden rounded-3xl border border-border bg-card shadow-elevated lg:grid-cols-[1.05fr_0.95fr]">
        <section className="relative hidden overflow-hidden bg-gradient-to-br from-blue-50 via-white to-teal-50 p-12 lg:block">
          <div className="absolute left-0 top-0 h-48 w-48 rounded-full bg-blue-100/80 blur-3xl" />
          <div className="absolute bottom-16 right-12 h-72 w-72 rounded-full bg-teal-100/80 blur-3xl" />
          <Logo className="relative z-10" />
          <div className="relative z-10 mt-20 max-w-xl">
            <h1 className="text-balance text-4xl font-extrabold leading-tight tracking-tight text-slate-950">Streamline operations. <br />Elevate patient care.</h1>
            <p className="mt-5 max-w-md text-lg leading-8 text-muted-foreground">Real-time insights, smarter workflows, and seamless compatibility across your organization.</p>
          </div>
          <Card className="relative z-10 mx-auto mt-12 max-w-[560px] p-5 shadow-elevated">
            <p className="text-xs font-bold">Operational Overview</p>
            <div className="mt-3 grid grid-cols-4 gap-3">
              {["Patients", "Doctors", "Rooms", "Appointments"].map((item, index) => (
                <div key={item} className="rounded-xl border border-border bg-white p-3">
                  <p className="text-[10px] text-muted-foreground">{item}</p>
                  <p className="mt-1 text-lg font-extrabold">API</p>
                </div>
              ))}
            </div>
            <div className="mt-4 h-28 rounded-xl border border-border bg-gradient-to-r from-blue-50 to-teal-50" />
          </Card>
          <div className="relative z-10 mt-8 grid max-w-2xl gap-4">
            {features.map((feature) => (
              <div key={feature.title} className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-primary shadow-card">
                  <feature.icon className="h-6 w-6" />
                </div>
                <div>
                  <p className="font-bold">{feature.title}</p>
                  <p className="text-sm text-muted-foreground">{feature.description}</p>
                </div>
              </div>
            ))}
          </div>
          <p className="absolute bottom-8 left-12 text-sm text-muted-foreground">© 2025 Core Medical Operational. All rights reserved.</p>
        </section>

        <section className="flex items-center justify-center p-6 lg:p-12">
          <Card className="w-full max-w-[600px] border-none p-8 shadow-none lg:p-12">
            <div className="mb-10 text-center">
              <Logo className="justify-center" />
              <h2 className="mt-7 text-3xl font-extrabold tracking-tight">Core Medical Operational</h2>
              <p className="mt-2 text-muted-foreground">Medical operations and compatibility platform</p>
            </div>
            <form className="space-y-5" onSubmit={form.handleSubmit(onSubmit)}>
              <div className="space-y-2">
                <Label>Email address</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
                  <Input className="pl-11" placeholder="Enter your email" {...form.register("email")} />
                </div>
                {form.formState.errors.email ? <p className="text-xs text-red-600">{form.formState.errors.email.message}</p> : null}
              </div>
              <div className="space-y-2">
                <Label>Password</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
                  <Input className="pl-11 pr-11" type="password" placeholder="Enter your password" {...form.register("password")} />
                  <Eye className="absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
                </div>
                {form.formState.errors.password ? <p className="text-xs text-red-600">{form.formState.errors.password.message}</p> : null}
              </div>
              <div className="flex items-center justify-between text-sm">
                <label className="flex items-center gap-2"><input type="checkbox" className="h-4 w-4 rounded border-border" /> Remember me</label>
                <button type="button" className="font-semibold text-primary">Forgot password?</button>
              </div>
              <Button className="h-12 w-full" type="submit" disabled={form.formState.isSubmitting}>Sign in</Button>
            </form>
            <div className="mt-8 rounded-2xl border border-blue-100 bg-blue-50 p-4 text-sm text-blue-900">
              This login uses only your backend endpoint: <b>POST /api/auth/login</b>. Demo access was removed so every screen depends on the real JWT and API data.
            </div>
          </Card>
        </section>
      </div>
    </main>
  );
}
