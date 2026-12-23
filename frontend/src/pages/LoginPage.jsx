import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Loader2 } from "lucide-react";

import { getCurrentUser, login as loginRequest } from "../api/auth";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import useAuth from "../hooks/useAuth";
import { getApiErrorMessage, isApiUnavailableError } from "../utils/errorHandling";

function getConfiguredDemoCredentials() {
  const email = String(import.meta.env.VITE_DEMO_EMAIL || "").trim();
  const password = String(import.meta.env.VITE_DEMO_PASSWORD || "");

  return email && password ? { email, password } : null;
}

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({ email: "", password: "" });
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isWakingServer, setIsWakingServer] = useState(false);
  const demoCredentials = getConfiguredDemoCredentials();

  useEffect(() => {
    if (!isSubmitting) {
      setIsWakingServer(false);
      return undefined;
    }

    const timer = window.setTimeout(() => setIsWakingServer(true), 5000);
    return () => window.clearTimeout(timer);
  }, [isSubmitting]);

  function handleChange(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  function handleUseDemo() {
    setErrorMessage("");
    setForm(demoCredentials);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setErrorMessage("");
    setIsSubmitting(true);

    try {
      const normalizedEmail = form.email.trim();
      const result = await loginRequest({
        email: normalizedEmail,
        password: form.password,
      });

      if (!result?.access_token) {
        throw new Error("Respuesta de autenticación inválida");
      }

      const currentUser = await getCurrentUser();
      await login(currentUser);
      navigate("/dashboard", { replace: true });
    } catch (error) {
      const fallbackMessage = isApiUnavailableError(error)
        ? "El servidor se está iniciando y puede tardar hasta un minuto. Vuelve a intentarlo en unos segundos."
        : "No pudimos iniciar sesión. Revisa tu correo y contraseña.";
      setErrorMessage(
        isApiUnavailableError(error)
          ? fallbackMessage
          : getApiErrorMessage(error, fallbackMessage)
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-neutral-50 px-4 py-8 sm:px-8">
      <div className="grid w-full max-w-5xl items-center gap-7 md:grid-cols-2 md:gap-12 lg:gap-20">
        <header>
          <h1 className="text-4xl font-semibold tracking-tight text-neutral-800 md:text-6xl">
            ManttoAI
          </h1>
          <p className="mt-2 text-neutral-500">Monitoreo de equipos y mantenimiento predictivo</p>
          <img
            className="mt-5 h-28 w-full object-cover md:mt-8 md:h-72"
            src="/portada.webp"
            width="1200"
            height="350"
            alt=""
          />
        </header>
        <section aria-labelledby="login-title" className="w-full md:max-w-sm">
          <h2 id="login-title" className="text-xl font-semibold tracking-tight text-neutral-600">
            Iniciar sesión
          </h2>
          <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-5">
            <Input
              label="Email"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              placeholder="tu@email.com"
              autoComplete="email"
              className="!border-neutral-400 focus:!border-black"
              required
            />
            <Input
              label="Contraseña"
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              placeholder="••••••••"
              autoComplete="current-password"
              className="!border-neutral-400 focus:!border-black"
              required
            />

            {demoCredentials && (
              <div className="border-l-2 border-neutral-800 bg-neutral-100 p-4">
                <p className="text-sm font-medium text-neutral-800">
                  ¿Quieres explorar el panel?
                </p>
                <p className="mt-1 text-xs text-neutral-500">
                  Carga la cuenta de solo lectura y pulsa Continuar.
                </p>
                <Button
                  type="button"
                  variant="ghost"
                  className="mt-3 w-full border border-neutral-600 !text-neutral-800"
                  onClick={handleUseDemo}
                  disabled={isSubmitting}
                >
                  Usar cuenta demo
                </Button>
              </div>
            )}

            {/* Error message */}
            {errorMessage && (
              <div
                className="rounded-lg bg-danger-50 px-4 py-3 text-sm text-danger-600"
                role="alert"
              >
                {errorMessage}
              </div>
            )}

            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full"
              variant="secondary"
              size="lg"
            >
              {isSubmitting ? (
                <span className="flex items-center justify-center gap-2">
                  <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                  Ingresando...
                </span>
              ) : (
                "Continuar"
              )}
            </Button>
            {isWakingServer && (
              <p className="text-center text-sm text-primary-700" role="status">
                El backend gratuito se está iniciando. Puede tardar hasta un minuto.
              </p>
            )}
          </form>
        </section>
      </div>
    </main>
  );
}
