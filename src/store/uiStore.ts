import { create } from "zustand";
import { persist } from "zustand/middleware";

type Theme = "dark" | "light";
type Lang = "es" | "en";

interface UIState {
  theme: Theme;
  lang: Lang;
  sidebarOpen: boolean;
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
  toggleLang: () => void;
  setLang: (lang: Lang) => void;
  toggleSidebar: () => void;
}

export const useUI = create<UIState>()(
  persist(
    (set) => ({
      theme: "dark",
      lang: "es",
      sidebarOpen: true,
      toggleTheme: () =>
        set((s) => ({ theme: s.theme === "dark" ? "light" : "dark" })),
      setTheme: (theme: Theme) => set({ theme }),
      toggleLang: () => set((s) => ({ lang: s.lang === "es" ? "en" : "es" })),
      setLang: (lang: Lang) => set({ lang }),
      toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
    }),
    { name: "bookmarks-ui" },
  ),
);

export default useUI;
