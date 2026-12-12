"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, Loader2, Lock } from "lucide-react";
import { adminLoginSchema } from "@/lib/validators";
import { z } from "zod";
import { loginAdmin } from "./actions";

type LoginInput = z.infer<typeof adminLoginSchema>;

export function AdminLoginForm() {
  const [isPending, startTransition] = useTransition();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(adminLoginSchema),
  });

  const onSubmit = (values: LoginInput) => {
    setErrorMsg(null);
    startTransition(async () => {
      const res = await loginAdmin(values);
      if (res?.error) {
        setErrorMsg(res.error);
      }
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      {errorMsg && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-800"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="flex flex-col gap-2">
        <label htmlFor="email" className="text-sm font-semibold text-ink-900">
          Email
        </label>
        <input
          id="email"
          type="email"
          autoComplete="email"
          className="min-h-[44px] w-full rounded-xl border border-ink-200 px-4 py-2.5 text-base text-ink-900 focus:border-brand-600 focus:outline-none"
          {...register("email")}
        />
        {errors.email && (
          <p className="text-sm text-red-600">{errors.email.message}</p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="password" className="text-sm font-semibold text-ink-900">
          Password
        </label>
        <input
          id="password"
          type="password"
          autoComplete="current-password"
          className="min-h-[44px] w-full rounded-xl border border-ink-200 px-4 py-2.5 text-base text-ink-900 focus:border-brand-600 focus:outline-none"
          {...register("password")}
        />
        {errors.password && (
          <p className="text-sm text-red-600">{errors.password.message}</p>
        )}
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 py-3 text-base font-semibold text-white transition-all hover:bg-brand-700 active:scale-[0.98] disabled:opacity-60"
      >
        {isPending ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            <span>Signing in...</span>
          </>
        ) : (
          <>
            <Lock className="h-4 w-4" aria-hidden="true" />
            <span>Sign In</span>
          </>
        )}
      </button>
    </form>
  );
}
