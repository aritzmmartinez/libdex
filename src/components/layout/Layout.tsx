import { Outlet, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import Sidebar from "./Sidebar";
import Header from "./Header";
import { ROUTES } from "@/routes";
import { useUI } from "@/store/uiStore";

export default function Layout() {
  const { theme, sidebarOpen, toggleSidebar } = useUI();
  const navigate = useNavigate();

  useEffect(() => {
    document.documentElement.classList.toggle("theme-light", theme === "light");
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  return (
    <div className="h-screen w-full overflow-hidden" data-testid="app-layout">
      <Sidebar />
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40"
          onClick={toggleSidebar}
          aria-hidden="true"
        />
      )}
      <div className="flex flex-col h-full pl-17">
        <Header
          onSearchSubmit={(q) =>
            navigate(`${ROUTES.LIBRARY}?q=${encodeURIComponent(q)}`)
          }
        />
        <main
          className="flex-1 overflow-y-auto overflow-x-hidden px-6 md:px-10 py-8"
          data-testid="main-content"
        >
          <Outlet />
        </main>
      </div>
    </div>
  );
}
