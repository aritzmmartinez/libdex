import { Link } from "react-router-dom";
import { ROUTES } from "@/routes";
import { useMemo } from "react";
import { useBooks } from "@/hooks/useBooks";
import BookCard from "@/components/books/BookCard";
import { useUI } from "@/store/uiStore";
import { t } from "@/lib/i18n";
import { BookOpen, Plus, ArrowRight } from "lucide-react";

export default function Dashboard() {
  const { books, loading } = useBooks();
  const { lang } = useUI();

  const stats = useMemo(() => {
    const finished = books.filter((b: any) => b.status === "finished").length;
    const reading = books.filter((b: any) => b.status === "reading").length;
    const chapters = books.reduce(
      (acc: number, b: any) => acc + (b.total_chapters || 0),
      0,
    );
    return { finished, reading, chapters };
  }, [books]);

  const current = books.find((b: any) => b.status === "reading");
  const recent = books.slice(0, 6);

  return (
    <div className="space-y-10" data-testid="dashboard-page">
      <div className="flex items-end justify-between flex-wrap gap-4">
        <div>
          <div className="label-kicker mb-2">01 · {t(lang, "dashboard")}</div>
          <h1
            className="text-4xl sm:text-5xl font-light"
            style={{ fontFamily: "Outfit" }}
          >
            {t(lang, "tagline")}
          </h1>
        </div>
        <Link
          to={ROUTES.LIBRARY}
          className="btn-primary"
          data-testid="dashboard-new-book"
        >
          <Plus size={16} /> {t(lang, "new_book")}
        </Link>
      </div>

      <div
        className="grid grid-cols-1 sm:grid-cols-3 gap-4"
        data-testid="stats-grid"
      >
        <StatCard label={t(lang, "books_read")} value={stats.finished} />
        <StatCard label={t(lang, "in_progress")} value={stats.reading} />
        <StatCard label={t(lang, "total_chapters")} value={stats.chapters} />
      </div>

      {current && (
        <section
          className="card-flat p-6 flex flex-col md:flex-row gap-6"
          data-testid="currently-reading"
        >
          <div className="label-kicker md:hidden">
            {t(lang, "currently_reading")}
          </div>
          <div className="w-28 shrink-0">
            {current.cover_url ? (
              <img
                src={current.cover_url}
                alt="book-cover"
                className="w-full aspect-2/3 object-cover rounded-md border"
                style={{ borderColor: "var(--border)" }}
              />
            ) : (
              <div
                className="w-full aspect-2/3 rounded-md border flex items-center justify-center"
                style={{
                  borderColor: "var(--border)",
                  color: "var(--text-muted)",
                }}
              >
                <BookOpen />
              </div>
            )}
          </div>
          <div className="flex-1 flex flex-col justify-between">
            <div>
              <div className="label-kicker hidden md:block">
                {t(lang, "currently_reading")}
              </div>
              <h2 className="text-2xl mt-2" style={{ fontFamily: "Outfit" }}>
                {current.title}
              </h2>
              <p className="text-sm" style={{ color: "var(--text-2)" }}>
                {current.author}
              </p>
              {current.global_summary && (
                <p
                  className="mt-3 text-sm line-clamp-3"
                  style={{ color: "var(--text-2)" }}
                >
                  {current.global_summary}
                </p>
              )}
            </div>
            <Link
              to={ROUTES.BOOK(current.id)}
              className="btn-secondary self-start mt-4"
              data-testid="currently-reading-open"
            >
              {t(lang, "open")} <ArrowRight size={14} />
            </Link>
          </div>
        </section>
      )}

      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl" style={{ fontFamily: "Outfit" }}>
            {t(lang, "recent_books")}
          </h2>
          <Link to={ROUTES.LIBRARY} className="btn-ghost text-xs">
            {t(lang, "view_all")} <ArrowRight size={14} />
          </Link>
        </div>
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="card-flat p-4 animate-pulse h-72" />
            ))}
          </div>
        ) : recent.length === 0 ? (
          <div
            className="card-flat p-10 text-center"
            style={{ color: "var(--text-2)" }}
            data-testid="dashboard-empty"
          >
            {t(lang, "empty_library")}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {recent.map((b: any) => (
              <BookCard key={b.id} book={b} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="card-flat p-6" data-testid={`stat-${label}`}>
      <div className="label-kicker mb-3" style={{ color: "var(--text-muted)" }}>
        {label}
      </div>
      <div className="text-4xl font-light" style={{ fontFamily: "Outfit" }}>
        {value}
      </div>
    </div>
  );
}
