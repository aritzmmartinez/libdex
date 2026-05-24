import { useEffect, ReactNode } from "react";
import "./index.css";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ROUTES } from "@/routes";
import { Toaster } from "sonner";
import { useAuth } from "@/hooks/useAuth";
import { useUI } from "@/store/uiStore";
import Layout from "@/components/layout/Layout";
import Login from "@/pages/Login";
import Dashboard from "@/pages/Dashboard";
import Library from "@/pages/Library";
import BookDetail from "@/pages/BookDetail";
import Settings from "@/pages/Settings";

function Protected({ children }: { children: ReactNode }) {
  const { session, loading } = useAuth();
  if (loading) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ background: "var(--bg)" }}
      >
        <div className="h-6 w-6 border-2 border-white/60 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }
  if (!session) return <Navigate to={ROUTES.LOGIN} replace />;
  return <>{children}</>;
}

export default function App() {
  const { theme } = useUI();
  useEffect(() => {
    document.documentElement.classList.toggle("theme-light", theme === "light");
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);
  return (
    <BrowserRouter>
      <Toaster
        theme={theme === "dark" ? "dark" : "light"}
        position="bottom-right"
        toastOptions={{
          style: {
            background: "var(--surface)",
            border: "1px solid var(--border)",
            color: "var(--text)",
          },
        }}
      />
      <Routes>
        <Route path={ROUTES.LOGIN} element={<Login />} />
        <Route
          path={ROUTES.HOME}
          element={
            <Protected>
              <Layout />
            </Protected>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path={ROUTES.LIBRARY} element={<Library />} />
          <Route path={ROUTES.BOOK_PARAM} element={<BookDetail />} />
          <Route path={ROUTES.SETTINGS} element={<Settings />} />
        </Route>
        <Route path="*" element={<Navigate to={ROUTES.HOME} replace />} />
      </Routes>
    </BrowserRouter>
  );
}
