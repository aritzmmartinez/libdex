import { useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useUI } from "@/store/uiStore";
import { t } from "@/lib/i18n";
import { toast } from "sonner";
import { Mail, Lock, Globe, Loader2 } from "lucide-react";

export default function Login() {
  const { session, loading, signInWithEmail } = useAuth();
  const { lang, toggleLang } = useUI();
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [busy, setBusy] = useState<boolean>(false);

  if (session) return <Navigate to="/" replace />;

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setBusy(true);
    const { error } = await signInWithEmail(email, password);
    setBusy(false);
    if (error) toast.error(error.message);
  };

  return (
    <div
      className="min-h-screen w-full grid md:grid-cols-2 animate-fade-up"
      data-testid="login-page"
    >
      <div
        className="hidden md:block relative overflow-hidden"
        style={{ background: "#050505" }}
      >
        <img
          src="/hero.webp"
          alt="hero-image"
          className="absolute inset-0 w-full h-full object-cover opacity-80"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(120deg, rgba(0,0,0,0.7), rgba(0,0,0,0.3))",
          }}
        />
        <div className="relative h-full flex flex-col justify-between p-12">
          <div>
            <div className="text-[10px] tracking-[0.3em] uppercase text-white/60">
              {t(lang, "app_name")}
            </div>
            <div
              className="mt-2 text-white text-3xl font-light"
              style={{ fontFamily: "Outfit" }}
            >
              {t(lang, "tagline")}
            </div>
          </div>
          <div
            className="text-white/70 text-sm max-w-sm"
            style={{ fontFamily: "Manrope" }}
          >
            {t(lang, "subtitle")}
          </div>
        </div>
      </div>

      <div
        className="flex items-center justify-center px-6 py-10"
        style={{ background: "var(--bg)" }}
      >
        <div className="w-full max-w-sm">
          <div className="flex items-center justify-between mb-10">
            <div
              className="text-xl font-light"
              style={{ fontFamily: "Outfit" }}
            >
              {t(lang, "app_name")}
            </div>
            <button
              className="btn-ghost text-xs"
              onClick={toggleLang}
              data-testid="login-lang-toggle"
            >
              <Globe size={14} /> {lang.toUpperCase()}
            </button>
          </div>

          <h1 className="text-3xl mb-2" style={{ fontFamily: "Outfit" }}>
            {t(lang, "sign_in")}
          </h1>
          <p className="text-sm mb-8" style={{ color: "var(--text-2)" }}>
            {t(lang, "tagline")}
          </p>

          <form onSubmit={submit} className="space-y-4">
            <label className="block">
              <span className="label-kicker block mb-1.5">
                {t(lang, "email")}
              </span>
              <div className="relative">
                <Mail
                  size={14}
                  className="absolute left-3 top-1/2 -translate-y-1/2"
                  style={{ color: "var(--text-muted)" }}
                />
                <input
                  data-testid="login-email-input"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input-field pl-9"
                  placeholder="you@email.com"
                />
              </div>
            </label>
            <label className="block">
              <span className="label-kicker block mb-1.5">
                {t(lang, "password")}
              </span>
              <div className="relative">
                <Lock
                  size={14}
                  className="absolute left-3 top-1/2 -translate-y-1/2"
                  style={{ color: "var(--text-muted)" }}
                />
                <input
                  data-testid="login-password-input"
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input-field pl-9"
                  placeholder="••••••••"
                />
              </div>
            </label>
            <button
              data-testid="login-submit-btn"
              type="submit"
              disabled={busy || loading}
              className="btn-primary w-full justify-center"
            >
              {busy && <Loader2 size={14} className="animate-spin" />}
              {t(lang, "sign_in")}
            </button>
          </form>
          <div
            className="mt-10 text-[10px] text-center"
            style={{ color: "var(--text-muted)" }}
          >
            v{__APP_VERSION__}
          </div>
        </div>
      </div>
    </div>
  );
}
