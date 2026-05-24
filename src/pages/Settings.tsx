import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useUI } from "@/store/uiStore";
import { t } from "@/lib/i18n";
import { toast } from "sonner";
import { Sun, Moon } from "lucide-react";

export default function Settings() {
  const { user, updateUser } = useAuth();
  const { lang, setLang, theme, setTheme } = useUI();
  const [displayName, setDisplayName] = useState<string>("");

  useEffect(() => {
    if (user?.user_metadata?.display_name !== undefined) {
      setDisplayName(user.user_metadata.display_name || "");
    }
  }, [user?.user_metadata?.display_name]);
  const [newPassword, setNewPassword] = useState<string>("");
  const [busy, setBusy] = useState<boolean>(false);

  const saveProfile = async () => {
    setBusy(true);
    const { error } = await updateUser({ data: { display_name: displayName } });
    setBusy(false);
    if (error) toast.error(error.message);
    else toast.success("Saved");
  };
  const changePassword = async () => {
    if (newPassword.length < 6) {
      toast.error("Min 6 chars");
      return;
    }
    setBusy(true);
    const { error } = await updateUser({ password: newPassword });
    setBusy(false);
    if (error) toast.error(error.message);
    else {
      toast.success("Password updated");
      setNewPassword("");
    }
  };

  return (
    <div className="max-w-2xl space-y-10" data-testid="settings-page">
      <div>
        <div className="label-kicker mb-2">04 · {t(lang, "settings")}</div>
        <h1 className="text-4xl font-light" style={{ fontFamily: "Outfit" }}>
          {t(lang, "settings")}
        </h1>
      </div>

      <section className="card-flat p-6 space-y-4">
        <div className="label-kicker">{t(lang, "appearance")}</div>
        <div className="flex items-center gap-2">
          <button
            data-testid="theme-dark-btn"
            className={theme === "dark" ? "btn-primary" : "btn-secondary"}
            onClick={() => setTheme("dark")}
          >
            <Moon size={14} /> {t(lang, "dark")}
          </button>
          <button
            data-testid="theme-light-btn"
            className={theme === "light" ? "btn-primary" : "btn-secondary"}
            onClick={() => setTheme("light")}
          >
            <Sun size={14} /> {t(lang, "light")}
          </button>
        </div>
        <div className="label-kicker pt-4">{t(lang, "language")}</div>
        <div className="flex items-center gap-2">
          <button
            data-testid="lang-es-btn"
            className={lang === "es" ? "btn-primary" : "btn-secondary"}
            onClick={() => setLang("es")}
          >
            Español
          </button>
          <button
            data-testid="lang-en-btn"
            className={lang === "en" ? "btn-primary" : "btn-secondary"}
            onClick={() => setLang("en")}
          >
            English
          </button>
        </div>
      </section>

      <section className="card-flat p-6 space-y-4">
        <div className="label-kicker">{t(lang, "account")}</div>
        <div className="text-sm" style={{ color: "var(--text-2)" }}>
          {user?.email}
        </div>
        <label className="block">
          <span className="label-kicker block mb-1.5">
            {t(lang, "display_name")}
          </span>
          <input
            data-testid="display-name-input"
            className="input-field"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
          />
        </label>
        <button
          data-testid="save-profile-btn"
          className="btn-primary"
          onClick={saveProfile}
          disabled={busy}
        >
          {t(lang, "save")}
        </button>

        <div className="pt-6 border-t" style={{ borderColor: "var(--border)" }}>
          <label className="block">
            <span className="label-kicker block mb-1.5">
              {t(lang, "new_password")}
            </span>
            <input
              data-testid="new-password-input"
              type="password"
              className="input-field"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
          </label>
          <button
            data-testid="change-password-btn"
            className="btn-secondary mt-3"
            onClick={changePassword}
            disabled={busy}
          >
            {t(lang, "change_password")}
          </button>
        </div>
      </section>
    </div>
  );
}
