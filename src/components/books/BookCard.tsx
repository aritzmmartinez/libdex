import { Link } from "react-router-dom";
import { ROUTES } from "@/routes";
import { Star, BookOpen } from "lucide-react";
import { useUI } from "@/store/uiStore";
import { t } from "@/lib/i18n";

const statusColor: Record<string, string> = {
  reading: "var(--accent-blue)",
  finished: "var(--accent-green)",
  paused: "var(--accent-yellow)",
  pending: "var(--text-muted)",
};

interface BookCardProps {
  book: any;
  view?: "cards" | "list";
}

export default function BookCard({ book, view = "cards" }: BookCardProps) {
  const { lang } = useUI();
  const tags = (book.book_tags || []).map((bt: any) => bt.tags).filter(Boolean);

  if (view === "list") {
    return (
      <Link
        to={ROUTES.BOOK(book.id)}
        data-testid={`book-row-${book.id}`}
        className="card-flat flex items-center gap-4 p-3 animate-fade-up"
      >
        <Cover book={book} className="w-12 h-16 shrink-0" />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="text-base truncate" style={{ fontFamily: "Outfit" }}>
              {book.title}
            </h3>
            <span
              className="pill"
              style={{
                background: "rgba(255,255,255,0.05)",
                color: statusColor[book.status],
              }}
            >
              {t(lang, book.status)}
            </span>
          </div>
          <p className="text-sm truncate" style={{ color: "var(--text-2)" }}>
            {book.author}
          </p>
        </div>
        {book.global_rating ? (
          <div
            className="flex items-center gap-1 text-xs"
            style={{ color: "var(--accent-yellow)" }}
          >
            <Star size={14} fill="currentColor" /> {book.global_rating}
          </div>
        ) : null}
      </Link>
    );
  }

  return (
    <Link
      to={ROUTES.BOOK(book.id)}
      data-testid={`book-card-${book.id}`}
      className="card-flat p-4 flex flex-col gap-3 animate-fade-up"
    >
      <Cover book={book} className="aspect-2/3 w-full" />
      <div className="space-y-1 min-w-0">
        <span
          className="pill mb-1"
          style={{
            background: "rgba(255,255,255,0.05)",
            color: statusColor[book.status],
          }}
        >
          {t(lang, book.status)}
        </span>
        <h3
          className="text-base leading-tight line-clamp-2"
          style={{ fontFamily: "Outfit" }}
        >
          {book.title}
        </h3>
        <p className="text-xs truncate" style={{ color: "var(--text-2)" }}>
          {book.author}
        </p>
        {tags.length > 0 && (
          <div className="flex flex-wrap gap-1 pt-1">
            {tags.slice(0, 3).map((tg: any) => (
              <span
                key={tg.id}
                className="pill text-[10px]"
                style={{
                  background: tg.color + "22",
                  color: tg.color,
                  border: `1px solid ${tg.color}55`,
                }}
              >
                {tg.name}
              </span>
            ))}
          </div>
        )}
      </div>
    </Link>
  );
}

function Cover({ book, className = "" }: { book: any; className?: string }) {
  return book.cover_url ? (
    <img
      src={book.cover_url}
      alt={book.title}
      className={`object-cover rounded-md border ${className}`}
      style={{ borderColor: "var(--border)" }}
      onError={(e: any) => {
        e.currentTarget.style.display = "none";
      }}
    />
  ) : (
    <div
      className={`rounded-md border flex items-center justify-center ${className}`}
      style={{
        borderColor: "var(--border)",
        background: "var(--surface-2)",
        color: "var(--text-muted)",
      }}
    >
      <BookOpen size={20} />
    </div>
  );
}
