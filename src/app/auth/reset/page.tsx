import Link from "next/link";
import ResetPasswordForm from "./ResetPasswordForm";

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string | string[] }>;
}) {
  const token = (await searchParams).token;
  const validToken = typeof token === "string" && token.length > 0 ? token : null;

  return (
    <div className="bg-void flex min-h-screen flex-col items-center justify-center px-5">
      <Link href="/" className="font-mono text-lg font-bold text-text no-underline mb-6">Kastify</Link>
      <div className="w-full max-w-sm bg-surface border border-border rounded-lg p-6">
        <h1 className="text-xl font-semibold mb-4">Restablecer contraseña</h1>
        {validToken ? <ResetPasswordForm token={validToken} /> : (
          <p className="text-sm text-muted">El enlace no contiene un token válido. Solicita uno nuevo desde la página de recuperación.</p>
        )}
        <Link href={validToken ? "/auth" : "/auth/recover"} className="block mt-5 text-sm text-cyan hover:underline">
          {validToken ? "Volver al inicio de sesión" : "Solicitar otro enlace"}
        </Link>
      </div>
    </div>
  );
}
