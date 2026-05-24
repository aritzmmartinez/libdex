import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  BookOpen,
  Settings,
  ChevronsLeft,
  ChevronsRight,
  LogOut,
  Globe,
  Sun,
  Moon,
} from "lucide-react";
import { useUI } from "@/store/uiStore";
import { useAuth } from "@/hooks/useAuth";
import { t } from "@/lib/i18n";
import { ROUTES } from "@/routes";

const links = [
  { to: ROUTES.HOME, icon: LayoutDashboard, key: "dashboard" },
  { to: ROUTES.LIBRARY, icon: BookOpen, key: "library" },
  { to: ROUTES.SETTINGS, icon: Settings, key: "settings" },
];

export default function Sidebar() {
  const { sidebarOpen, toggleSidebar, lang, theme, toggleTheme, toggleLang } =
    useUI();
  const { signOut, user } = useAuth();

  return (
    <aside
      data-testid="sidebar"
      className={`fixed left-0 top-0 h-full border-r flex flex-col transition-all duration-300 z-50 ${
        sidebarOpen ? "w-64" : "w-17"
      }`}
      style={{ background: "var(--surface)", borderColor: "var(--border)" }}
    >
      <div
        className="h-16 flex items-center justify-between px-4 border-b"
        style={{ borderColor: "var(--border)" }}
      >
        {sidebarOpen && (
          <div className="flex flex-col leading-tight">
            <span
              className="font-light text-lg"
              style={{ fontFamily: "Outfit" }}
            >
              {t(lang, "app_name")}
              <span className="btn-ghost text-xs">v{__APP_VERSION__}</span>
            </span>
            <span
              className="text-[10px] uppercase tracking-[0.22em]"
              style={{ color: "var(--text-muted)" }}
            >
              {t(lang, "tagline")}
            </span>
          </div>
        )}
        <button
          data-testid="sidebar-toggle-btn"
          onClick={toggleSidebar}
          className="btn-ghost p-2"
          aria-label="toggle sidebar"
        >
          {sidebarOpen ? (
            <ChevronsLeft size={16} />
          ) : (
            <ChevronsRight size={16} />
          )}
        </button>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1">
        {links.map(({ to, icon: Icon, key }) => (
          <NavLink
            key={to}
            to={to}
            end={to === ROUTES.HOME}
            data-testid={`nav-${key}`}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-md text-sm transition-colors ${
                isActive
                  ? "text-[var(--text)]"
                  : "text-[var(--text-2)] hover:text-[var(--text)] hover:bg-[var(--surface-2)]"
              }`
            }
            style={({ isActive }) => ({
              background: isActive ? "var(--surface-2)" : "transparent",
              borderLeft: isActive
                ? "2px solid var(--text)"
                : "2px solid transparent",
            })}
          >
            <Icon size={18} className="shrink-0" />
            {sidebarOpen && <span>{t(lang, key)}</span>}
          </NavLink>
        ))}
      </nav>

      <div
        className="p-3 border-t flex flex-col gap-1"
        style={{ borderColor: "var(--border)" }}
      >
        <div className={`flex gap-1 ${sidebarOpen ? "items-center" : "flex-col"}`}>
          <button
            data-testid="toggle-theme"
            className="btn-ghost p-2 flex-1 justify-center"
            onClick={toggleTheme}
            aria-label="theme"
          >
            {theme === "dark" ? <Moon size={16} /> : <Sun size={16} />}
            {sidebarOpen && (
              <span className="text-xs">
                {t(lang, theme === "dark" ? "dark" : "light")}
              </span>
            )}
          </button>
          <button
            data-testid="toggle-lang"
            className="btn-ghost p-2 flex-1 justify-center"
            onClick={toggleLang}
            aria-label="lang"
          >
            <Globe size={16} />
            {sidebarOpen && <span className="text-xs uppercase">{lang}</span>}
          </button>
        </div>
        {sidebarOpen && user && (
          <div
            className="px-2 py-2 text-[11px] space-y-0.5"
            style={{ color: "var(--text-muted)" }}
          >
            {user.user_metadata?.display_name && (
              <div className="truncate font-medium" style={{ color: "var(--text-2)" }} data-testid="user-display-name">
                {user.user_metadata.display_name}
              </div>
            )}
            <div className="truncate" data-testid="user-email">
              {user.email}
            </div>
          </div>
        )}
        <button
          data-testid="sign-out-btn"
          onClick={signOut}
          className="btn-ghost justify-start"
        >
          <LogOut size={16} />
          {sidebarOpen && <span>{t(lang, "sign_out")}</span>}
        </button>
      </div>
    </aside>
  );
}
