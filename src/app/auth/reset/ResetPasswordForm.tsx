"use client";

import { useState } from "react";

export default function ResetPasswordForm({ token }: { token: string }) {
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (password !== confirmation) {
      setError("Las contraseñas no coinciden");
      return;
    }
    setSubmitting(true);
    try {
      const response = await fetch("/api/auth/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, new_password: password }),
      });
      if (!response.ok) {
        const result = await response.json();
        setError(result.error || "No se pudo restablecer la contraseña");
        return;
      }
      setDone(true);
    } catch {
      setError("No se pudo conectar. Intenta nuevamente.");
    } finally {
      setSubmitting(false);
    }
  }

  if (done) return <p role="status" className="text-sm text-text">Contraseña actualizada. Ya puedes iniciar sesión.</p>;

  return (
    <form onSubmit={submit} className="space-y-4">
      <label className="block text-sm">
        Nueva contraseña
        <input type="password" autoComplete="new-password" required minLength={6} maxLength={30}
          value={password} onChange={(event) => setPassword(event.target.value)}
          className="mt-1 block w-full rounded border border-border bg-void p-2 text-text" />
      </label>
      <label className="block text-sm">
        Confirmar contraseña
        <input type="password" autoComplete="new-password" required minLength={6} maxLength={30}
          value={confirmation} onChange={(event) => setConfirmation(event.target.value)}
          className="mt-1 block w-full rounded border border-border bg-void p-2 text-text" />
      </label>
      {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
      <button type="submit" disabled={submitting} className="w-full rounded bg-cyan px-4 py-2 font-medium text-[#0f1117] disabled:opacity-60">
        {submitting ? "Actualizando..." : "Actualizar contraseña"}
      </button>
    </form>
  );
}
