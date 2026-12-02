"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  LoaderCircle,
  LockKeyhole,
  Mail,
  UserRound,
} from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  authErrorMessage,
  login,
  register as registerAccount,
} from "../auth.api";
import {
  registerSchema,
  loginFormSchema,
  type RegisterInput,
} from "../auth.schema";
import { useAuthStore } from "../auth.store";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const isRegister = mode === "register";
  const [showPassword, setShowPassword] = useState(false);
  const [completed, setCompleted] = useState(false);
  const session = useAuthStore((state) => state.session);
  const setSession = useAuthStore((state) => state.setSession);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput>({
    resolver: zodResolver(isRegister ? registerSchema : loginFormSchema),
    defaultValues: { name: "", email: "", password: "" },
  });

  async function onSubmit(data: RegisterInput) {
    try {
      const result = isRegister
        ? await registerAccount({
            name: data.name,
            email: data.email,
            password: data.password,
          })
        : await login({ email: data.email, password: data.password });
      setSession(result);
      setCompleted(true);
      toast.success(isRegister ? "Your account is ready!" : "Welcome back!");
    } catch (error) {
      const message = authErrorMessage(error);
      setError("root", { message });
      toast.error(message);
    }
  }

  if (completed && session) {
    return (
      <div
        className="[&_h2]:mt-3 [&_h2]:text-[32px] [&_h2]:leading-[1.23] [&_h2]:font-semibold [&_h2]:tracking-[-1.3px] [&>p]:mt-[17px] [&>p]:text-sm [&>p]:leading-[1.8] [&>p]:text-[#737e90] [&>p]:[overflow-wrap:anywhere] [&>p_strong]:font-medium [&>p_strong]:text-[#364257] dark:[&>p]:text-[#a1aec2] dark:[&>p_strong]:text-[#dae4f3]"
        role="status"
      >
        <span className="mb-7 grid size-[70px] place-items-center rounded-[22px] bg-[#edf4ff] text-[#0866ff] dark:bg-[#1c3050] dark:text-[#6ea8ff]">
          <CheckCircle2 size={32} />
        </span>
        <span className="block text-[10px] font-semibold tracking-[1.4px] text-[#758093] dark:text-[#a1aec2]">
          YOU’RE ALL SET
        </span>
        <h2>{isRegister ? "Welcome to Shortly." : "Good to see you again."}</h2>
        <p>
          You’re signed in as <strong>{session.user.email}</strong>.
        </p>
        <div className="mt-[26px] flex items-center gap-[13px] rounded-[18px] bg-[#f4f7fc] p-5 text-[#0866ff] [&_div]:flex [&_div]:flex-1 [&_div]:flex-col [&_div]:gap-1 [&_strong]:text-sm [&_strong]:text-[#29364e] [&_span]:text-xs [&_span]:text-[#758196] dark:bg-[#1b2433] dark:text-[#6ea8ff] dark:[&_strong]:text-[#dae4f3] dark:[&_span]:text-[#a1aec2]">
          <UserRound size={20} />
          <div>
            <strong>{session.user.name}</strong>
            <span>Your account is ready to go.</span>
          </div>
          <Check size={19} />
        </div>
        <p className="text-xs!">Your links dashboard is coming next.</p>
      </div>
    );
  }

  return (
    <>
      <nav
        className="mb-[30px] flex w-52 gap-[3px] rounded-[30px] bg-[#f3f4f6] p-[5px] md:mb-[37px] [&_a]:flex-1 [&_a]:rounded-[25px] [&_a]:px-3 [&_a]:py-2.5 [&_a]:text-center [&_a]:text-sm [&_a]:transition-colors motion-reduce:[&_a]:transition-none [&_a]:focus-visible:outline-2 [&_a]:focus-visible:outline-offset-4 [&_a]:focus-visible:outline-blue-600 dark:bg-[#0c1019]"
        aria-label="Account access"
      >
        <Link
          href="/login"
          className={
            !isRegister
              ? "bg-[#0866ff] text-white shadow-sm"
              : "text-[#677080] hover:bg-[#e7eaf0] dark:text-[#a1aec2] dark:hover:bg-[#243249]"
          }
          aria-current={!isRegister ? "page" : undefined}
        >
          Log in
        </Link>
        <Link
          href="/register"
          className={
            isRegister
              ? "bg-[#0866ff] text-white shadow-sm"
              : "text-[#677080] hover:bg-[#e7eaf0] dark:text-[#a1aec2] dark:hover:bg-[#243249]"
          }
          aria-current={isRegister ? "page" : undefined}
        >
          Sign up
        </Link>
      </nav>

      <header className="[&_h2]:mt-3 [&_h2]:text-[30px] [&_h2]:leading-[1.23] [&_h2]:font-semibold [&_h2]:tracking-[-1.3px] md:[&_h2]:text-[32px] [&_p]:mt-3 [&_p]:text-sm [&_p]:leading-[1.7] [&_p]:text-[#7b8290] dark:[&_p]:text-[#a1aec2]">
        <span className="block text-[10px] font-semibold tracking-[1.4px] text-[#758093] dark:text-[#a1aec2]">
          {isRegister
            ? "A FRESH START, A SHORTER LINK"
            : "YOUR NEXT CONNECTION STARTS HERE"}
        </span>
        <h2>{isRegister ? "Small links. Big beginnings." : "Welcome back."}</h2>
        <p>
          {isRegister
            ? "Create your account. Make room for bigger ideas."
            : "Your links, your insights, all in one place."}
        </p>
      </header>

      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="mt-[30px]"
        aria-label={
          isRegister ? "Create your account" : "Log in to your account"
        }
      >
        <fieldset
          disabled={isSubmitting}
          className="flex min-w-0 flex-col gap-[22px] border-0 p-0"
        >
          {isRegister && (
            <div className="flex flex-col gap-2.5 [&_label]:text-sm [&_label]:font-medium [&_label]:text-[#384153] dark:[&_label]:text-[#d0d9e8]">
              <Label htmlFor="name">Full name</Label>
              <div className="relative [&_input]:h-[51px] [&_input]:rounded-[14px] [&_input]:border-[#eceef2] [&_input]:bg-[#f6f7f9] [&_input]:py-0 [&_input]:pr-4 [&_input]:pl-11 [&_input]:text-sm [&_input]:shadow-none [&_input]:placeholder:text-[#9a9fac] [&_input]:focus-visible:border-[#0866ff] [&_input]:focus-visible:bg-white [&_input]:focus-visible:ring-blue-100 [&_input[aria-invalid=true]]:border-[#d64d55] dark:[&_input]:border-[#2a3547] dark:[&_input]:bg-[#1b2433] dark:[&_input]:placeholder:text-[#8b99b0] dark:[&_input]:focus-visible:bg-[#141b27] dark:[&_input]:focus-visible:ring-blue-900/40 dark:[&_input[aria-invalid=true]]:border-[#ff929b]">
                <UserRound
                  size={18}
                  className="pointer-events-none absolute top-4 left-4 z-10 text-[#9aa3b3] dark:text-[#8b99b0]"
                />
                <Input
                  id="name"
                  placeholder="Alex Morgan"
                  autoComplete="name"
                  {...register("name")}
                  aria-invalid={!!errors.name}
                  aria-describedby={errors.name ? "name-error" : undefined}
                />
              </div>
              {errors.name && (
                <p
                  id="name-error"
                  className="text-xs leading-normal text-[#b92f3b] dark:text-[#ff929b]"
                  role="alert"
                >
                  {errors.name.message}
                </p>
              )}
            </div>
          )}

          <div className="flex flex-col gap-2.5 [&_label]:text-sm [&_label]:font-medium [&_label]:text-[#384153] dark:[&_label]:text-[#d0d9e8]">
            <Label htmlFor="email">Email address</Label>
            <div className="relative [&_input]:h-[51px] [&_input]:rounded-[14px] [&_input]:border-[#eceef2] [&_input]:bg-[#f6f7f9] [&_input]:py-0 [&_input]:pr-4 [&_input]:pl-11 [&_input]:text-sm [&_input]:shadow-none [&_input]:placeholder:text-[#9a9fac] [&_input]:focus-visible:border-[#0866ff] [&_input]:focus-visible:bg-white [&_input]:focus-visible:ring-blue-100 [&_input[aria-invalid=true]]:border-[#d64d55] dark:[&_input]:border-[#2a3547] dark:[&_input]:bg-[#1b2433] dark:[&_input]:placeholder:text-[#8b99b0] dark:[&_input]:focus-visible:bg-[#141b27] dark:[&_input]:focus-visible:ring-blue-900/40 dark:[&_input[aria-invalid=true]]:border-[#ff929b]">
              <Mail
                size={18}
                className="pointer-events-none absolute top-4 left-4 z-10 text-[#9aa3b3] dark:text-[#8b99b0]"
              />
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                autoComplete="email"
                autoCapitalize="none"
                spellCheck={false}
                {...register("email")}
                aria-invalid={!!errors.email}
                aria-describedby={errors.email ? "email-error" : undefined}
              />
            </div>
            {errors.email && (
              <p
                id="email-error"
                className="text-xs leading-normal text-[#b92f3b] dark:text-[#ff929b]"
                role="alert"
              >
                {errors.email.message}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-2.5 [&_label]:text-sm [&_label]:font-medium [&_label]:text-[#384153] dark:[&_label]:text-[#d0d9e8]">
            <Label htmlFor="password">Password</Label>
            <div className="relative [&_input]:h-[51px] [&_input]:rounded-[14px] [&_input]:border-[#eceef2] [&_input]:bg-[#f6f7f9] [&_input]:py-0 [&_input]:pr-4 [&_input]:pl-11 [&_input]:text-sm [&_input]:shadow-none [&_input]:placeholder:text-[#9a9fac] [&_input]:focus-visible:border-[#0866ff] [&_input]:focus-visible:bg-white [&_input]:focus-visible:ring-blue-100 [&_input[aria-invalid=true]]:border-[#d64d55] dark:[&_input]:border-[#2a3547] dark:[&_input]:bg-[#1b2433] dark:[&_input]:placeholder:text-[#8b99b0] dark:[&_input]:focus-visible:bg-[#141b27] dark:[&_input]:focus-visible:ring-blue-900/40 dark:[&_input[aria-invalid=true]]:border-[#ff929b]">
              <LockKeyhole
                size={18}
                className="pointer-events-none absolute top-4 left-4 z-10 text-[#9aa3b3] dark:text-[#8b99b0]"
              />
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder={
                  isRegister ? "Create a password" : "Enter your password"
                }
                autoComplete={isRegister ? "new-password" : "current-password"}
                className="!pr-12"
                {...register("password")}
                aria-invalid={!!errors.password}
                aria-describedby={
                  errors.password
                    ? "password-error"
                    : isRegister
                      ? "password-hint"
                      : undefined
                }
              />
              <button
                type="button"
                className="absolute top-1.5 right-[7px] grid size-[38px] cursor-pointer place-items-center rounded-[10px] text-[#8f98a8] hover:bg-[#e9eff9] hover:text-[#0866ff] focus-visible:outline-2 focus-visible:outline-blue-600 dark:text-[#a1aec2] dark:hover:bg-[#243249] dark:hover:text-[#6ea8ff]"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {errors.password ? (
              <p
                id="password-error"
                className="text-xs leading-normal text-[#b92f3b] dark:text-[#ff929b]"
                role="alert"
              >
                {errors.password.message}
              </p>
            ) : (
              isRegister && (
                <p
                  id="password-hint"
                  className="text-xs leading-relaxed text-[#858c99] dark:text-[#9ba9bc]"
                >
                  A little security goes a long way. Use 6+ characters.
                </p>
              )
            )}
          </div>

          {errors.root && (
            <p
              className="rounded-xl border border-[#f4cdd0] bg-[#fff5f5] px-3.5 py-3 text-sm leading-relaxed text-[#ac2935] [overflow-wrap:anywhere] dark:border-[#70313d] dark:bg-[#321e28] dark:text-[#ffabb2]"
              role="alert"
            >
              {errors.root.message}
            </p>
          )}

          <Button
            type="submit"
            className="mt-1 h-[50px] w-full cursor-pointer gap-[9px] rounded-[30px] bg-[#0866ff] text-sm font-medium text-white shadow-[0_5px_12px_#0866ff12] hover:bg-[#0055e5]"
            disabled={isSubmitting}
          >
            {isSubmitting && (
              <LoaderCircle size={18} className="animate-spin" />
            )}
            {isSubmitting
              ? isRegister
                ? "Creating your account…"
                : "Logging you in…"
              : isRegister
                ? "Create your account"
                : "Log in to Shortly"}
          </Button>
        </fieldset>
      </form>

      <p className="mt-[26px] text-center text-sm leading-[1.8] text-[#7d8594] [&_a]:ml-[3px] [&_a]:font-medium [&_a]:text-[#0866ff] [&_a]:underline-offset-4 [&_a]:hover:underline [&_a]:focus-visible:outline-2 [&_a]:focus-visible:outline-blue-600 dark:text-[#a1aec2] dark:[&_a]:text-[#6ea8ff]">
        {isRegister ? "Already part of the story?" : "New around here?"}{" "}
        <Link href={isRegister ? "/login" : "/register"}>
          {isRegister ? "Log in" : "Create an account"}
        </Link>
      </p>
      {isRegister && (
        <p className="mt-[17px] flex items-center justify-center gap-[5px] text-xs text-[#7a8696] [&_svg]:text-[#0866ff] dark:text-[#a1aec2] dark:[&_svg]:text-[#6ea8ff]">
          <Check size={14} /> Free to start. No card needed.
        </p>
      )}
    </>
  );
}
