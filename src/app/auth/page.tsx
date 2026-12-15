"use client";

import { useState } from "react";
import { ShieldCheck } from "lucide-react";
import { loginUser, registerUser } from "@/services/api/auth";

export default function AuthPage() {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"organiser" | "delegate">("organiser");
  const [message, setMessage] = useState("");

  async function handleSubmit() {
    setMessage("");
    try {
      if (mode === "register") {
        await registerUser({ full_name: fullName, email, password, role });
        setMessage("Account created. You can now sign in.");
        setMode("login");
        return;
      }
      await loginUser(email, password);
      window.location.href = role === "organiser"
        ? "/organizer/dashboard"
        : "/";
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Authentication failed.");
    }
  }

  return (
    <main className="join-shell">
      <div className="join-card">
        <div className="join-brand"><ShieldCheck size={18} /><strong>DIPLOMAT</strong></div>
        <span>{mode === "login" ? "SECURE SIGN IN" : "ACCOUNT REGISTRATION"}</span>
        <h1>{mode === "login" ? "Sign in" : "Create account"}</h1>
        {mode === "register" ? (
          <label className="join-code-field"><input value={fullName} onChange={(event) => setFullName(event.target.value)} placeholder="Full name" /></label>
        ) : null}
        <label className="join-code-field"><input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Email address" /></label>
        <label className="join-code-field"><input type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Password" /></label>
        {mode === "register" ? (
          <label className="join-code-field">
            <select value={role} onChange={(event) => setRole(event.target.value as "organiser" | "delegate")}>
              <option value="organiser">Organiser</option>
              <option value="delegate">Delegate</option>
            </select>
          </label>
        ) : null}
        {message ? <p role="status">{message}</p> : null}
        <button type="button" className="enter-chamber" onClick={handleSubmit}>
          {mode === "login" ? "Sign in" : "Create account"}
        </button>
        <button type="button" className="auth-mode-switch" onClick={() => setMode(mode === "login" ? "register" : "login")}>
          {mode === "login" ? "Create an account" : "Use an existing account"}
        </button>
      </div>
    </main>
  );
}
