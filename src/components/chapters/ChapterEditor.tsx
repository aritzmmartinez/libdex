import { useEffect, useRef, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Check, Loader2, Plus, Trash2 } from "lucide-react";
import { useAutosave } from "@/hooks/useChapters";
import { useQuotes } from "@/hooks/useQuotes";
import { Checkbox } from "@/components/ui/checkbox";
import { useUI } from "@/store/uiStore";
import { t } from "@/lib/i18n";
import { toast } from "sonner";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  chapter?: any;
  chapterNumber: number;
  upsertChapter: (payload: any) => Promise<any>;
}

export default function ChapterEditor({
  open,
  onOpenChange,
  chapter,
  chapterNumber,
  upsertChapter,
}: Props) {
  const { lang } = useUI();
  const [form, setForm] = useState({
    main_idea: "",
    highlights: "",
    personal_connection: "",
    doubts: "",
    key_data: "",
    completed: false,
  });
  const initialized = useRef(false);

  useEffect(() => {
    if (open) {
      initialized.current = false;
      setForm({
        main_idea: chapter?.main_idea || "",
        highlights: chapter?.highlights || "",
        personal_connection: chapter?.personal_connection || "",
        doubts: chapter?.doubts || "",
        key_data: chapter?.key_data || "",
        completed: !!chapter?.completed,
      });
      setTimeout(() => {
        initialized.current = true;
      }, 50);
    }
  }, [open, chapter]);

  const [status, trigger] = useAutosave(
    async (next: any) =>
      upsertChapter({ chapter_number: chapterNumber, ...next }),
    1000,
  );

  const update = (patch: Partial<typeof form>) => {
    const next = { ...form, ...patch };
    setForm(next);
    if (initialized.current) trigger(next);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        data-testid="chapter-editor-dialog"
        className="max-w-2xl"
        style={{ background: "var(--surface)", borderColor: "var(--border)" }}
      >
        <DialogHeader className="">
          <div className="flex items-center justify-between w-full">
            <DialogTitle className="" style={{ fontFamily: "Outfit" }}>
              {t(lang, "chapter")} {chapterNumber}
            </DialogTitle>
            <div className="flex items-center gap-3 mr-6">
              <SaveIndicator status={status} lang={lang} />
              <Checkbox
                checked={form.completed}
                onCheckedChange={(v) => update({ completed: v })}
                label={t(lang, "mark_completed")}
                data-testid="chapter-completed-checkbox"
              />
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-5 max-h-[70vh] overflow-y-auto pr-2">
          <Section
            label={t(lang, "main_idea")}
            hint={t(lang, "main_idea_help")}
          >
            <textarea
              data-testid="chapter-main-idea"
              rows={2}
              className="input-field resize-none"
              value={form.main_idea}
              onChange={(e) => update({ main_idea: e.target.value })}
            />
          </Section>
          <Section label={t(lang, "highlights")}>
            <textarea
              data-testid="chapter-highlights"
              rows={5}
              className="input-field resize-none"
              value={form.highlights}
              onChange={(e) => update({ highlights: e.target.value })}
            />
          </Section>

          {/* Notable Quotes */}
          {chapter?.id && <QuotesSection chapterId={chapter.id} lang={lang} />}

          <div className="highlight-connection p-4 rounded-md">
            <div
              className="label-kicker mb-1"
              style={{ color: "var(--accent-yellow)" }}
            >
              ★ {t(lang, "personal_connection")}
            </div>
            <div
              className="text-[11px] mb-2"
              style={{ color: "var(--text-2)" }}
            >
              {t(lang, "personal_connection_help")}
            </div>
            <textarea
              data-testid="chapter-personal-connection"
              rows={5}
              className="input-field resize-none"
              style={{ background: "rgba(0,0,0,0.3)" }}
              value={form.personal_connection}
              onChange={(e) => update({ personal_connection: e.target.value })}
            />
          </div>
          <Section label={t(lang, "doubts")}>
            <textarea
              data-testid="chapter-doubts"
              rows={3}
              className="input-field resize-none"
              value={form.doubts}
              onChange={(e) => update({ doubts: e.target.value })}
            />
          </Section>
          <Section label={t(lang, "key_data")} hint={t(lang, "key_data_help")}>
            <textarea
              data-testid="chapter-key-data"
              rows={3}
              className="input-field resize-none"
              value={form.key_data}
              onChange={(e) => update({ key_data: e.target.value })}
            />
          </Section>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function QuotesSection({
  chapterId,
  lang,
}: {
  chapterId: string;
  lang: string;
}) {
  const { quotes, addQuote, deleteQuote } = useQuotes(chapterId);
  const [draft, setDraft] = useState("");
  const [adding, setAdding] = useState(false);

  const handleAdd = async () => {
    if (!draft.trim()) return;
    const { error } = await addQuote(draft);
    if (error) toast.error(error.message);
    else {
      setDraft("");
      setAdding(false);
    }
  };

  const handleDelete = async (id: string) => {
    const { error } = await deleteQuote(id);
    if (error) toast.error(error.message);
  };

  return (
    <div>
      <div className="label-kicker mb-2">{t(lang, "notable_quotes")}</div>
      <div className="space-y-2">
        {quotes.length === 0 && !adding && (
          <p className="text-[12px]" style={{ color: "var(--text-muted)" }}>
            {t(lang, "no_quotes")}
          </p>
        )}
        {quotes.map((q) => (
          <div
            key={q.id}
            className="flex items-start gap-2 pl-3"
            style={{ borderLeft: "2px solid var(--accent-yellow)" }}
            data-testid={`quote-${q.id}`}
          >
            <p
              className="text-sm flex-1 italic"
              style={{ color: "var(--text-2)" }}
            >
              {q.quote_text}
            </p>
            <button
              className="btn-ghost p-1 shrink-0"
              onClick={() => handleDelete(q.id)}
              data-testid={`delete-quote-${q.id}`}
            >
              <Trash2 size={11} />
            </button>
          </div>
        ))}
        {adding && (
          <div className="space-y-1.5">
            <textarea
              rows={2}
              className="input-field resize-none text-sm italic"
              style={{ borderLeft: "2px solid var(--accent-yellow)" }}
              placeholder={t(lang, "quote_placeholder")}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              autoFocus
              data-testid="new-quote-input"
            />
            <div className="flex gap-2">
              <button
                className="btn-primary text-xs px-3 py-1"
                onClick={handleAdd}
                data-testid="save-quote-btn"
              >
                <Check size={12} /> {t(lang, "save")}
              </button>
              <button
                className="btn-ghost text-xs"
                onClick={() => {
                  setAdding(false);
                  setDraft("");
                }}
              >
                {t(lang, "cancel")}
              </button>
            </div>
          </div>
        )}
        {!adding && (
          <button
            className="btn-ghost text-xs mt-1"
            style={{ color: "var(--accent-yellow)" }}
            onClick={() => setAdding(true)}
            data-testid="add-quote-btn"
          >
            <Plus size={12} /> {t(lang, "add_quote")}
          </button>
        )}
      </div>
    </div>
  );
}

function Section(props: any) {
  const { label, hint, children } = props;
  return (
    <div>
      <div className="label-kicker mb-1.5">{label}</div>
      {hint && (
        <div
          className="text-[11px] mb-2"
          style={{ color: "var(--text-muted)" }}
        >
          {hint}
        </div>
      )}
      {children}
    </div>
  );
}

function SaveIndicator({ status, lang }: { status: string; lang: string }) {
  if (status === "saving") {
    return (
      <span
        data-testid="save-indicator"
        className="text-[11px] flex items-center gap-1.5"
        style={{ color: "var(--text-2)" }}
      >
        <Loader2 size={12} className="animate-spin" /> {t(lang, "saving")}
      </span>
    );
  }
  if (status === "saved") {
    return (
      <span
        data-testid="save-indicator"
        className="text-[11px] flex items-center gap-1.5"
        style={{ color: "var(--accent-green)" }}
      >
        <Check size={12} /> {t(lang, "saved")}
      </span>
    );
  }
  return (
    <span
      data-testid="save-indicator"
      className="text-[11px]"
      style={{ color: "var(--text-muted)" }}
    >
      &nbsp;
    </span>
  );
}
