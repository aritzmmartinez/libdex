import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Select } from "@/components/ui/select";
import { DatePicker } from "@/components/ui/date-picker";
import { findCover } from "@/lib/openlibrary";
import { useUI } from "@/store/uiStore";
import { t } from "@/lib/i18n";
import { toast } from "sonner";

const STATUSES = ["pending", "reading", "paused", "finished"];

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initial?: any | null;
  onSubmit: (payload: any) => Promise<void>;
}

export default function BookForm({
  open,
  onOpenChange,
  initial = null,
  onSubmit,
}: Props) {
  const { lang } = useUI();
  const [form, setForm] = useState<any>({
    title: "",
    author: "",
    total_chapters: "",
    status: "pending",
    started_at: "",
    finished_at: "",
    cover_url: "",
  });
  const [coverLoading, setCoverLoading] = useState(false);

  useEffect(() => {
    if (initial) {
      setForm({
        title: initial.title || "",
        author: initial.author || "",
        total_chapters: initial.total_chapters ?? "",
        status: initial.status || "pending",
        started_at: initial.started_at || "",
        finished_at: initial.finished_at || "",
        cover_url: initial.cover_url || "",
      });
    } else {
      setForm({
        title: "",
        author: "",
        total_chapters: "",
        status: "pending",
        started_at: "",
        finished_at: "",
        cover_url: "",
      });
    }
  }, [initial, open]);

  const set = (k: string, v: any) => setForm((p: any) => ({ ...p, [k]: v }));

  const autoCover = async () => {
    if (!form.title) return;
    setCoverLoading(true);
    const url = await findCover(form.title, form.author);
    setCoverLoading(false);
    if (url) {
      set("cover_url", url);
      toast.success("Cover found");
    } else {
      toast.message("No cover found");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.author.trim()) {
      toast.error("Title and author required");
      return;
    }
    const payload = {
      ...form,
      total_chapters: form.total_chapters ? Number(form.total_chapters) : null,
      started_at: form.started_at || null,
      finished_at: form.finished_at || null,
      cover_url: form.cover_url || null,
    };
    await onSubmit(payload);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        data-testid="book-form-dialog"
        className="max-w-lg"
        style={{ background: "var(--surface)", borderColor: "var(--border)" }}
      >
        <DialogHeader className="">
          <DialogTitle className="" style={{ fontFamily: "Outfit" }}>
            {initial ? t(lang, "edit") : t(lang, "new_book")}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Field label={t(lang, "title")}>
            <input
              data-testid="book-title-input"
              className="input-field"
              value={form.title}
              onChange={(e) => set("title", e.target.value)}
              required
            />
          </Field>
          <Field label={t(lang, "author")}>
            <input
              data-testid="book-author-input"
              className="input-field"
              value={form.author}
              onChange={(e) => set("author", e.target.value)}
              required
            />
          </Field>
          <div className="flex gap-3">
            <Field label={t(lang, "total_chapters")} className="flex-1">
              <input
                data-testid="book-chapters-input"
                className="input-field"
                type="number"
                min="0"
                value={form.total_chapters}
                onChange={(e) => set("total_chapters", e.target.value)}
              />
            </Field>
            <Field label={t(lang, "status")} className="flex-1">
              <Select
                data-testid="book-status-select"
                value={form.status}
                onValueChange={(v) => set("status", v)}
                options={STATUSES.map((s) => ({ value: s, label: t(lang, s) }))}
              />
            </Field>
          </div>
          <div className="flex gap-3">
            <Field label={t(lang, "started_at")} className="flex-1">
              <DatePicker
                value={form.started_at}
                onChange={(v) => set("started_at", v)}
                placeholder="—"
              />
            </Field>
            <Field label={t(lang, "finished_at")} className="flex-1">
              <DatePicker
                value={form.finished_at}
                onChange={(v) => set("finished_at", v)}
                placeholder="—"
              />
            </Field>
          </div>
          <Field label={t(lang, "cover_url")}>
            <div className="flex gap-2">
              <input
                className="input-field flex-1"
                value={form.cover_url}
                onChange={(e) => set("cover_url", e.target.value)}
                placeholder="https://…"
              />
              <button
                type="button"
                data-testid="find-cover-btn"
                onClick={autoCover}
                className="btn-secondary shrink-0"
              >
                {coverLoading ? t(lang, "look_cover") : "Open Library"}
              </button>
            </div>
            {form.cover_url && (
              <img
                src={form.cover_url}
                alt="preview"
                className="mt-2 h-28 rounded-md border"
                style={{ borderColor: "var(--border)" }}
                onError={(e: any) => {
                  e.currentTarget.style.display = "none";
                }}
              />
            )}
          </Field>

          <DialogFooter className="">
            <button
              type="button"
              className="btn-secondary"
              onClick={() => onOpenChange(false)}
              data-testid="book-form-cancel"
            >
              {t(lang, "cancel")}
            </button>
            <button
              type="submit"
              className="btn-primary"
              data-testid="book-form-save"
            >
              {t(lang, "save")}
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function Field(props: any) {
  const { label, children, className = "" } = props;
  return (
    <label className={`block ${className}`}>
      <span className="label-kicker block mb-1.5">{label}</span>
      {children}
    </label>
  );
}
