
"use client";

import { useState } from "react";
import { GraduationCap, Eye, EyeOff } from "lucide-react";

export default function AuthPage() {
  const [mode, setMode] = useState("login");
  const [showPassword, setShowPassword] = useState(false);

  const changeMode = (newMode) => {
    setMode(newMode);
    setShowPassword(false);
  };

  const inputClass =
    "h-12 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  const labelClass =
    "mb-2 block text-sm font-medium text-slate-900";

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#edf8fa] px-4 py-8">
      <div className="w-full max-w-[420px] rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">

        {/* College Branding */}
        <div className="mb-6 text-center">
          <GraduationCap
            size={44}
            className="mx-auto mb-3 text-blue-600"
          />

          <h1 className="text-2xl font-bold text-slate-900">
            GEC ARWAL CAMPUS
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            College Event Management System
          </p>
        </div>

        {/* Authentication Form */}
        <form
          key={mode}
          className="space-y-4 border-t border-slate-200 pt-6"
          onSubmit={(e) => e.preventDefault()}
        >

          {/* Full Name */}
          {mode === "register" && (
            <div>
              <label htmlFor="name" className={labelClass}>
                Full Name
              </label>

              <input
                id="name"
                name="name"
                type="text"
                placeholder="Enter your full name"
                autoComplete="name"
                className={inputClass}
                required
              />
            </div>
          )}

          {/* Email Address */}
          <div>
            <label htmlFor="email" className={labelClass}>
              Email Address
            </label>

            <input
              id="email"
              name="email"
              type="email"
              placeholder={
                mode === "forgot"
                  ? "Enter your registered email"
                  : "Enter your email"
              }
              autoComplete="email"
              className={inputClass}
              required
            />
          </div>

          {/* Password */}
          {mode !== "forgot" && (
            <div>
              <label htmlFor="password" className={labelClass}>
                Password
              </label>

              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder={
                    mode === "register"
                      ? "Create a password"
                      : "Enter your password"
                  }
                  autoComplete={
                    mode === "register"
                      ? "new-password"
                      : "current-password"
                  }
                  minLength={mode === "register" ? 8 : undefined}
                  className={`${inputClass} pr-11`}
                  required
                />

                <button
                  type="button"
                  aria-label={
                    showPassword ? "Hide password" : "Show password"
                  }
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                >
                  {showPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>

              <div className="mt-3 text-right">
                <button
                  type="button"
                  onClick={() => changeMode("forgot")}
                  className="text-sm font-medium text-blue-600 hover:underline"
                >
                  Forgot Password?
                </button>
              </div>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            className="h-12 w-full rounded-lg bg-blue-600 font-semibold text-white transition hover:bg-blue-700"
          >
            {mode === "login"
              ? "Sign In"
              : mode === "register"
              ? "Create Account"
              : "Send Reset Link"}
          </button>
        </form>

        {/* Form Navigation */}
        <div className="mt-5 text-center text-sm text-slate-500">
          {mode === "login" ? (
            <>
              Don&apos;t have an account?{" "}
              <button
                type="button"
                onClick={() => changeMode("register")}
                className="font-medium text-blue-600 hover:underline"
              >
                Register
              </button>
            </>
          ) : mode === "register" ? (
            <>
              Already have an account?{" "}
              <button
                type="button"
                onClick={() => changeMode("login")}
                className="font-medium text-blue-600 hover:underline"
              >
                Sign In
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => changeMode("login")}
              className="font-medium text-blue-600 hover:underline"
            >
              Back to Sign In
            </button>
          )}
        </div>

      </div>
    </main>
  );
}
