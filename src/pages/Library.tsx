import { useMemo, useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { useBooks } from "@/hooks/useBooks";
import BookCard from "@/components/books/BookCard";
import BookForm from "@/components/books/BookForm";
import { useUI } from "@/store/uiStore";
import { t } from "@/lib/i18n";
import { Plus, LayoutGrid, List, Filter } from "lucide-react";
import { toast } from "sonner";

const STATUSES = ["all", "reading", "finished", "paused", "pending"];

export default function Library() {
  const { books, loading, createBook } = useBooks();
  const { lang } = useUI();
  const [params, setParams] = useSearchParams();
  const [status, setStatus] = useState<string>(params.get("status") || "all");
  const [view, setView] = useState<string>("cards");
  const [q, setQ] = useState<string>(params.get("q") || "");
  const [open, setOpen] = useState<boolean>(false);

  useEffect(() => {
    setQ(params.get("q") || "");
  }, [params]);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return books.filter((b: any) => {
      if (status !== "all" && b.status !== status) return false;
      if (!needle) return true;
      return (
        b.title?.toLowerCase().includes(needle) ||
        b.author?.toLowerCase().includes(needle) ||
        b.global_summary?.toLowerCase().includes(needle) ||
        (b.top_ideas || []).some((i: string) =>
          i.toLowerCase().includes(needle),
        )
      );
    });
  }, [books, q, status]);

  const submit = async (payload: any) => {
    const { error } = await createBook(payload);
    if (error) toast.error(error.message);
    else {
      toast.success("Book added");
      setOpen(false);
    }
  };

  return (
    <div className="space-y-6" data-testid="library-page">
      <div className="flex items-end justify-between flex-wrap gap-4">
        <div>
          <div className="label-kicker mb-2">02 · {t(lang, "library")}</div>
          <h1 className="text-4xl font-light" style={{ fontFamily: "Outfit" }}>
            {filtered.length}{" "}
            <span style={{ color: "var(--text-2)" }}>/ {books.length}</span>
          </h1>
        </div>
        <button
          className="btn-primary"
          data-testid="library-add-book"
          onClick={() => setOpen(true)}
        >
          <Plus size={16} /> {t(lang, "new_book")}
        </button>
      </div>

      <div className="space-y-3">
        <div className="flex gap-3 items-center">
          <div className="relative flex-1 min-w-0">
            <input
              data-testid="library-search-input"
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setParams({
                  q: e.target.value,
                  ...(status !== "all" ? { status } : {}),
                });
              }}
              placeholder={t(lang, "search_placeholder")}
              className="input-field w-full"
            />
          </div>
          <div
            className="shrink-0 flex items-center border rounded-md overflow-hidden"
            style={{ borderColor: "var(--border)" }}
          >
            <button
              data-testid="view-cards"
              onClick={() => setView("cards")}
              className="px-3 py-2 transition-colors"
              style={{
                background: view === "cards" ? "var(--surface-2)" : "transparent",
                color: view === "cards" ? "var(--text)" : "var(--text-muted)",
              }}
            >
              <LayoutGrid size={14} />
            </button>
            <button
              data-testid="view-list"
              onClick={() => setView("list")}
              className="px-3 py-2 transition-colors"
              style={{
                background: view === "list" ? "var(--surface-2)" : "transparent",
                color: view === "list" ? "var(--text)" : "var(--text-muted)",
              }}
            >
              <List size={14} />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-1 overflow-x-auto scrollbar-none" data-testid="status-filter">
          <Filter size={14} className="shrink-0" style={{ color: "var(--text-muted)" }} />
          {STATUSES.map((s) => (
            <button
              key={s}
              data-testid={`filter-${s}`}
              onClick={() => setStatus(s)}
              className="pill shrink-0 transition-colors"
              style={
                status === s
                  ? {
                      background: "var(--text)",
                      color: "var(--bg)",
                      border: "1px solid var(--text)",
                    }
                  : {
                      background: "transparent",
                      border: "1px solid var(--border)",
                      color: "var(--text-2)",
                    }
              }
            >
              {t(lang, s)}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="card-flat p-4 animate-pulse h-72" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div
          className="card-flat p-12 text-center"
          style={{ color: "var(--text-2)" }}
          data-testid="library-empty"
        >
          {books.length === 0
            ? t(lang, "empty_library")
            : t(lang, "no_results")}
        </div>
      ) : view === "cards" ? (
        <div
          className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4"
          data-testid="books-grid"
        >
          {filtered.map((b: any) => (
            <BookCard key={b.id} book={b} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col gap-2" data-testid="books-list">
          {filtered.map((b: any) => (
            <BookCard key={b.id} book={b} view="list" />
          ))}
        </div>
      )}

      <BookForm
        open={open}
        onOpenChange={setOpen}
        initial={null}
        onSubmit={submit}
      />
    </div>
  );
}
