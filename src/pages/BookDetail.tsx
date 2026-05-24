import { useEffect, useState, useCallback } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { ROUTES } from "@/routes";
import { supabase } from "@/lib/supabase";
import { useBooks } from "@/hooks/useBooks";
import { useChapters } from "@/hooks/useChapters";
import ChapterEditor from "@/components/chapters/ChapterEditor";
import BookForm from "@/components/books/BookForm";
import GlossarySection from "@/components/books/GlossarySection";
import { useUI } from "@/store/uiStore";
import { t } from "@/lib/i18n";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  ArrowLeft,
  Star,
  Plus,
  Trash2,
  Edit,
  FileDown,
  Check,
  X,
  Tag as TagIcon,
} from "lucide-react";
import { toast } from "sonner";

export default function BookDetail() {
  const { id } = useParams<{ id?: string }>();
  const navigate = useNavigate();
  const { lang } = useUI();
  const { getBook, updateBook, deleteBook } = useBooks();

  const [book, setBook] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [editOpen, setEditOpen] = useState<boolean>(false);
  const [deleteOpen, setDeleteOpen] = useState<boolean>(false);
  const [deletingChapterId, setDeletingChapterId] = useState<string | null>(
    null,
  );
  const [editingChapter, setEditingChapter] = useState<any>(null);
  const [tagsAll, setTagsAll] = useState<any[]>([]);
  const [newTagName, setNewTagName] = useState<string>("");
  const [newTagColor, setNewTagColor] = useState<string>("#3366FF");

  const { chapters, upsertChapter, deleteChapter } = useChapters(id);

  const loadBook = useCallback(async () => {
    setLoading(true);
    const { data } = await getBook(id);
    setBook(data);
    setLoading(false);
  }, [getBook, id]);

  const loadTags = useCallback(async () => {
    const { data } = await supabase.from("tags").select("*").order("name");
    setTagsAll(data ?? []);
  }, []);

  useEffect(() => {
    loadBook();
    loadTags();
  }, [loadBook, loadTags]);

  if (loading) return <div className="animate-pulse card-flat h-96" />;
  if (!book) {
    return (
      <div className="card-flat p-10 text-center">
        Not found.{" "}
        <Link to={ROUTES.LIBRARY} className="underline">
          Back to library
        </Link>
      </div>
    );
  }

  const bookTags = (book.book_tags ?? [])
    .map((bt: any) => bt.tags)
    .filter((tag: any) => tag !== null);

  const topIdeas = [
    book.top_ideas?.[0] ?? "",
    book.top_ideas?.[1] ?? "",
    book.top_ideas?.[2] ?? "",
  ];

  const isFinished = book.status === "finished";

  const saveField = async (patch: any) => {
    const { error } = await updateBook(book.id, patch);
    if (error) toast.error(error.message);
    else setBook((prev: any) => (prev ? { ...prev, ...patch } : prev));
  };

  const updateIdea = (idx: number, value: string) => {
    const next = [...topIdeas];
    next[idx] = value;
    saveField({ top_ideas: next });
  };

  const onDelete = async () => {
    const { error } = await deleteBook(book.id);
    if (error) toast.error(error.message);
    else {
      toast.success("Deleted");
      navigate(ROUTES.LIBRARY);
    }
  };

  const addChapter = async () => {
    const nextNumber = (chapters[chapters.length - 1]?.chapter_number ?? 0) + 1;
    const { data } = await upsertChapter({ chapter_number: nextNumber });
    if (data) setEditingChapter(data);
  };

  const toggleTag = async (tag: any) => {
    const hasTag = bookTags.some((t2: any) => t2.id === tag.id);
    if (hasTag) {
      await supabase
        .from("book_tags")
        .delete()
        .eq("book_id", book.id)
        .eq("tag_id", tag.id);
    } else {
      await supabase
        .from("book_tags")
        .insert({ book_id: book.id, tag_id: tag.id });
    }
    loadBook();
  };

  const createTag = async () => {
    if (!newTagName.trim()) return;
    const {
      data: { user },
    } = await supabase.auth.getUser();
    const { data, error } = await supabase
      .from("tags")
      .insert({
        name: newTagName.trim(),
        color: newTagColor,
        user_id: user?.id,
      })
      .select()
      .single();
    if (error) {
      toast.error(error.message);
      return;
    }
    setNewTagName("");
    setTagsAll((prev) => [...prev, data]);
    await supabase
      .from("book_tags")
      .insert({ book_id: book.id, tag_id: data.id });
    loadBook();
  };

  const exportMarkdown = () => {
    const lines: string[] = [];
    lines.push(`# ${book.title}`);
    lines.push(`_${book.author}_`);
    if (book.status) lines.push(`**Status:** ${book.status}`);
    if (book.global_rating) {
      lines.push(
        `**Rating:** ${"★".repeat(book.global_rating)}${"☆".repeat(5 - book.global_rating)}`,
      );
    }
    if (book.global_summary) {
      lines.push("\n## Global Summary\n");
      lines.push(book.global_summary);
    }
    if (topIdeas.some(Boolean)) {
      lines.push("\n## Top 3 Ideas\n");
      topIdeas.forEach(
        (idea, idx) => idea && lines.push(`${idx + 1}. ${idea}`),
      );
    }
    if (book.next_book) {
      lines.push("\n## Next Book\n");
      lines.push(book.next_book);
    }
    if (chapters.length) {
      lines.push("\n## Chapters\n");
      chapters.forEach((c: any) => {
        lines.push(
          `\n### Chapter ${c.chapter_number}${c.completed ? " ✓" : ""}\n`,
        );
        if (c.main_idea) lines.push(`**Main idea:** ${c.main_idea}`);
        if (c.highlights) lines.push(`\n**Highlights:**\n\n${c.highlights}`);
        if (c.personal_connection) {
          lines.push(
            `\n**Real-life connection:**\n\n> ${c.personal_connection.replace(/\n/g, "\n> ")}`,
          );
        }
        if (c.doubts) lines.push(`\n**Doubts:**\n\n${c.doubts}`);
        if (c.key_data) lines.push(`\n**Key data:**\n\n${c.key_data}`);
      });
    }
    const blob = new Blob([lines.join("\n")], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${book.title}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8" data-testid="book-detail-page">
      {/* Header */}
      <div className="flex items-center justify-between">
        <Link
          to={ROUTES.LIBRARY}
          className="btn-ghost"
          data-testid="back-to-library"
        >
          <ArrowLeft size={14} /> {t(lang, "library")}
        </Link>
        <div className="flex items-center gap-2">
          <button
            className="btn-secondary"
            onClick={exportMarkdown}
            data-testid="export-md-btn"
          >
            <FileDown size={14} />
            <span className="hidden sm:inline">{t(lang, "export_md")}</span>
          </button>
          <button
            className="btn-secondary"
            onClick={() => setEditOpen(true)}
            data-testid="edit-book-btn"
          >
            <Edit size={14} />
            <span className="hidden sm:inline">{t(lang, "edit")}</span>
          </button>
          <button
            className="btn-secondary"
            style={{ color: "var(--accent-red)" }}
            onClick={() => setDeleteOpen(true)}
            data-testid="delete-book-btn"
          >
            <Trash2 size={14} />
            <span className="hidden sm:inline">{t(lang, "delete")}</span>
          </button>
        </div>
      </div>

      {/* Book info */}
      <section className="grid md:grid-cols-[auto,1fr] gap-6 items-start">
        <div className="w-44">
          {book.cover_url ? (
            <img
              src={book.cover_url}
              alt=""
              className="w-full aspect-2/3 object-cover rounded-md border"
              style={{ borderColor: "var(--border)" }}
            />
          ) : (
            <div
              className="w-full aspect-2/3 rounded-md border"
              style={{
                borderColor: "var(--border)",
                background: "var(--surface-2)",
              }}
            />
          )}
        </div>
        <div className="space-y-4">
          <div>
            <div className="label-kicker mb-2">
              03 · {t(lang, book.status ?? "")}
            </div>
            <h1
              className="text-4xl sm:text-5xl font-light"
              style={{ fontFamily: "Outfit" }}
            >
              {book.title}
            </h1>
            <p className="text-lg mt-1" style={{ color: "var(--text-2)" }}>
              {book.author}
            </p>
          </div>
          <div className="flex items-center gap-4 flex-wrap text-sm">
            <Stars
              value={book.global_rating ?? null}
              onChange={(v: number | null) => saveField({ global_rating: v })}
              disabled={!isFinished}
              disabledTitle={t(lang, "rate_when_finished")}
            />
            {(book.started_at || book.finished_at) && (
              <div style={{ color: "var(--text-muted)" }}>
                {book.started_at ?? "…"} → {book.finished_at ?? "…"}
              </div>
            )}
          </div>
          <div className="flex flex-wrap gap-2 items-center">
            {bookTags.map((tg: any) => (
              <span
                key={tg.id}
                className="pill"
                style={{
                  background: `${tg.color}22`,
                  color: tg.color,
                  border: `1px solid ${tg.color}55`,
                }}
              >
                {tg.name}
                <button
                  onClick={() => toggleTag(tg)}
                  className="opacity-70 hover:opacity-100"
                >
                  <X size={10} />
                </button>
              </span>
            ))}
            <TagPicker
              tagsAll={tagsAll}
              bookTags={bookTags}
              onToggle={toggleTag}
              newTagName={newTagName}
              setNewTagName={setNewTagName}
              newTagColor={newTagColor}
              setNewTagColor={setNewTagColor}
              onCreateTag={createTag}
              lang={lang}
            />
          </div>
        </div>
      </section>

      {/* Summary & Ideas */}
      <section className="grid md:grid-cols-2 gap-6">
        <div
          className="card-flat p-6 space-y-3"
          style={!isFinished ? { opacity: 0.7 } : undefined}
        >
          <div className="label-kicker">{t(lang, "global_summary")}</div>
          <AutosaveTextarea
            rows={6}
            value={book.global_summary ?? ""}
            onSave={(v: string) => saveField({ global_summary: v })}
            placeholder={t(lang, "summary_placeholder")}
            style={
              !isFinished
                ? { borderColor: "var(--border)", opacity: 0.85 }
                : undefined
            }
            testid="book-summary-textarea"
          />
        </div>
        <div className="card-flat p-6 space-y-3">
          <div className="label-kicker">{t(lang, "top_ideas")}</div>
          {[0, 1, 2].map((idx) => (
            <div key={idx} className="flex items-start gap-3">
              <span
                className="mt-2.5 text-xs"
                style={{ color: "var(--accent-yellow)" }}
              >
                0{idx + 1}
              </span>
              <AutosaveInput
                value={topIdeas[idx]}
                onSave={(v: string) => updateIdea(idx, v)}
                placeholder="…"
                testid={`top-idea-${idx}`}
              />
            </div>
          ))}
        </div>
      </section>

      {/* Chapters */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl" style={{ fontFamily: "Outfit" }}>
            {t(lang, "chapters")}
          </h2>
          <button
            className="btn-primary"
            onClick={addChapter}
            data-testid="add-chapter-btn"
          >
            <Plus size={14} /> {t(lang, "add_chapter")}
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {chapters.map((c: any) => (
            <div
              key={c.id}
              role="button"
              tabIndex={0}
              data-testid={`chapter-${c.chapter_number}`}
              onClick={() => setEditingChapter(c)}
              onKeyDown={(e) => e.key === "Enter" && setEditingChapter(c)}
              className="card-flat p-4 text-left flex items-start justify-between gap-3 cursor-pointer"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span
                    className="mono text-xs"
                    style={{ color: "var(--text-muted)" }}
                  >
                    Ch. {c.chapter_number}
                  </span>
                  {c.completed && (
                    <Check size={12} style={{ color: "var(--accent-green)" }} />
                  )}
                </div>
                <div className="text-sm line-clamp-2">
                  {c.main_idea ?? (
                    <span style={{ color: "var(--text-muted)" }}>—</span>
                  )}
                </div>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setDeletingChapterId(c.id);
                }}
                className="btn-ghost p-1"
                data-testid={`delete-chapter-${c.chapter_number}`}
              >
                <Trash2 size={12} />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Glossary */}
      {id && <GlossarySection bookId={id} lang={lang} />}

      {/* Modals */}
      <BookForm
        open={editOpen}
        onOpenChange={setEditOpen}
        initial={book}
        onSubmit={async (payload: any) => {
          await saveField(payload);
          setEditOpen(false);
          toast.success("Saved");
        }}
      />

      <ChapterEditor
        open={!!editingChapter}
        onOpenChange={(v: boolean) => {
          if (!v) setEditingChapter(null);
        }}
        chapter={editingChapter}
        chapterNumber={editingChapter?.chapter_number}
        upsertChapter={upsertChapter}
      />

      <AlertDialog
        open={!!deletingChapterId}
        onOpenChange={(v) => {
          if (!v) setDeletingChapterId(null);
        }}
      >
        <AlertDialogContent data-testid="delete-chapter-dialog">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete chapter?</AlertDialogTitle>
            <AlertDialogDescription>
              {t(lang, "confirm_delete")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="delete-chapter-cancel">
              {t(lang, "cancel")}
            </AlertDialogCancel>
            <AlertDialogAction
              data-testid="delete-chapter-confirm"
              style={{ background: "var(--accent-red)" }}
              onClick={() => {
                if (deletingChapterId) deleteChapter(deletingChapterId);
                setDeletingChapterId(null);
              }}
            >
              {t(lang, "delete")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent className="" data-testid="delete-book-dialog">
          <AlertDialogHeader className="">
            <AlertDialogTitle className="">Delete book?</AlertDialogTitle>
            <AlertDialogDescription className="">
              {t(lang, "confirm_delete")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="">
            <AlertDialogCancel className="" data-testid="delete-book-cancel">
              {t(lang, "cancel")}
            </AlertDialogCancel>
            <AlertDialogAction
              className=""
              onClick={onDelete}
              data-testid="delete-book-confirm"
              style={{ background: "var(--accent-red)" }}
            >
              {t(lang, "delete")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function Stars({
  value,
  onChange,
  disabled,
  disabledTitle,
}: {
  value: number | null;
  onChange: (v: number | null) => void;
  disabled?: boolean;
  disabledTitle?: string;
}) {
  return (
    <div
      className="flex items-center gap-0.5"
      data-testid="rating-stars"
      title={disabled ? disabledTitle : undefined}
      style={disabled ? { opacity: 0.35, pointerEvents: "none" } : undefined}
    >
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          onClick={() => !disabled && onChange(n === value ? null : n)}
          className="p-0.5"
          data-testid={`rating-${n}`}
          tabIndex={disabled ? -1 : 0}
        >
          <Star
            size={18}
            fill={value && n <= value ? "currentColor" : "none"}
            style={{
              color:
                value && n <= value
                  ? "var(--accent-yellow)"
                  : "var(--text-muted)",
            }}
          />
        </button>
      ))}
    </div>
  );
}

function AutosaveTextarea({
  value,
  onSave,
  rows = 4,
  placeholder,
  style,
  testid,
}: {
  value: string;
  onSave: (v: string) => void;
  rows?: number;
  placeholder?: string;
  style?: React.CSSProperties;
  testid?: string;
}) {
  const [local, setLocal] = useState<string>(value);

  useEffect(() => setLocal(value), [value]);

  useEffect(() => {
    if (local === value) return;
    const timer = setTimeout(() => onSave(local), 800);
    return () => clearTimeout(timer);
  }, [local, value, onSave]);

  return (
    <textarea
      rows={rows}
      data-testid={testid}
      className="input-field resize-none"
      style={style}
      value={local}
      placeholder={placeholder}
      onChange={(e) => setLocal(e.target.value)}
    />
  );
}

function AutosaveInput({
  value,
  onSave,
  placeholder,
  testid,
}: {
  value: string;
  onSave: (v: string) => void;
  placeholder?: string;
  testid?: string;
}) {
  const [local, setLocal] = useState<string>(value);

  useEffect(() => setLocal(value), [value]);

  useEffect(() => {
    if (local === value) return;
    const timer = setTimeout(() => onSave(local), 800);
    return () => clearTimeout(timer);
  }, [local, value, onSave]);

  return (
    <input
      data-testid={testid}
      className="input-field"
      value={local}
      onChange={(e) => setLocal(e.target.value)}
      placeholder={placeholder}
    />
  );
}

function TagPicker({
  tagsAll,
  bookTags,
  onToggle,
  newTagName,
  setNewTagName,
  newTagColor,
  setNewTagColor,
  onCreateTag,
  lang,
}: {
  tagsAll: any[];
  bookTags: any[];
  onToggle: (tg: any) => void;
  newTagName: string;
  setNewTagName: (s: string) => void;
  newTagColor: string;
  setNewTagColor: (s: string) => void;
  onCreateTag: () => void;
  lang: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        className="pill hover:bg-white/5"
        style={{ border: "1px solid var(--border)", color: "var(--text-2)" }}
        onClick={() => setOpen((x) => !x)}
        data-testid="add-tag-btn"
      >
        <TagIcon size={10} /> {t(lang, "add_tag")}
      </button>
      {open && (
        <div
          className="absolute top-full mt-2 left-0 w-64 card-flat p-3 z-30"
          data-testid="tag-picker"
        >
          <div className="flex flex-wrap gap-1 mb-3 max-h-32 overflow-y-auto">
            {tagsAll.map((tg) => {
              const picked = bookTags.some((b) => b.id === tg.id);
              return (
                <button
                  key={tg.id}
                  onClick={() => onToggle(tg)}
                  className="pill"
                  style={{
                    background: picked ? `${tg.color}22` : "transparent",
                    color: tg.color,
                    border: `1px solid ${tg.color}55`,
                  }}
                >
                  {picked ? <Check size={10} /> : null} {tg.name}
                </button>
              );
            })}
            {tagsAll.length === 0 && (
              <span className="text-xs" style={{ color: "var(--text-muted)" }}>
                —
              </span>
            )}
          </div>
          <div className="flex items-center gap-1.5">
            <input
              data-testid="new-tag-input"
              className="input-field text-xs"
              value={newTagName}
              onChange={(e) => setNewTagName(e.target.value)}
              placeholder={t(lang, "new_tag")}
            />
            <input
              data-testid="new-tag-color"
              type="color"
              className="h-9 w-9 rounded-md border"
              value={newTagColor}
              onChange={(e) => setNewTagColor(e.target.value)}
              style={{ borderColor: "var(--border)" }}
            />
            <button
              className="btn-primary text-xs px-2"
              onClick={onCreateTag}
              data-testid="create-tag-btn"
            >
              <Plus size={12} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
