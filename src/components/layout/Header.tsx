import { Search } from "lucide-react";
import { useState } from "react";
import { useUI } from "@/store/uiStore";
import { t } from "@/lib/i18n";

interface Props {
  onSearchSubmit?: (q: string) => void;
}

export default function Header({ onSearchSubmit }: Props) {
  const { lang } = useUI();
  const [q, setQ] = useState("");

  return (
    <header
      className="glass-header h-16 flex items-center px-6 md:px-10 sticky top-0 z-20"
      data-testid="app-header"
    >
      <form
        className="w-full max-w-xl flex items-center gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          onSearchSubmit?.(q);
        }}
      >
        <Search size={16} style={{ color: "var(--text-muted)" }} />
        <input
          data-testid="global-search-input"
          type="text"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={t(lang, "search_placeholder")}
          className="flex-1 bg-transparent outline-none text-sm placeholder:text-(--text-muted)"
        />
      </form>
    </header>
  );
}
