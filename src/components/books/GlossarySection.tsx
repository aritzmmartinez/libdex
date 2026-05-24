import { useState } from "react";
import {
  ChevronDown,
  ChevronRight,
  Plus,
  Trash2,
  Check,
  X,
} from "lucide-react";
import { useGlossary } from "@/hooks/useGlossary";
import { t } from "@/lib/i18n";
import { toast } from "sonner";
import type { GlossaryEntry } from "@/types";

interface Props {
  bookId: string;
  lang: string;
}

export default function GlossarySection({ bookId, lang }: Props) {
  const { entries, addEntry, updateEntry, deleteEntry } = useGlossary(bookId);
  const [open, setOpen] = useState(false);
  const [adding, setAdding] = useState(false);
  const [newTerm, setNewTerm] = useState("");
  const [newDef, setNewDef] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);

  const handleAdd = async () => {
    if (!newTerm.trim() || !newDef.trim()) return;
    const { error } = await addEntry(newTerm, newDef);
    if (error) toast.error(error.message);
    else {
      setNewTerm("");
      setNewDef("");
      setAdding(false);
    }
  };

  const handleDelete = async (id: string) => {
    const { error } = await deleteEntry(id);
    if (error) toast.error(error.message);
  };

  return (
    <section>
      <button
        className="flex items-center gap-2 w-full text-left mb-4"
        onClick={() => setOpen((x) => !x)}
        data-testid="glossary-toggle"
      >
        <h2 className="text-2xl" style={{ fontFamily: "Outfit" }}>
          {t(lang, "glossary")}
        </h2>
        {open ? (
          <ChevronDown size={18} style={{ color: "var(--text-muted)" }} />
        ) : (
          <ChevronRight size={18} style={{ color: "var(--text-muted)" }} />
        )}
        <span
          className="pill ml-1"
          style={{
            color: "var(--text-muted)",
            border: "1px solid var(--border)",
          }}
        >
          {entries.length}
        </span>
      </button>

      {open && (
        <div className="card-flat p-6 space-y-4">
          {entries.length === 0 && !adding && (
            <p className="text-sm" style={{ color: "var(--text-muted)" }}>
              {t(lang, "no_glossary")}
            </p>
          )}

          {entries.map((entry) =>
            editingId === entry.id ? (
              <GlossaryEditRow
                key={entry.id}
                entry={entry}
                onSave={async (term, definition) => {
                  const { error } = await updateEntry(entry.id, {
                    term,
                    definition,
                  });
                  if (error) toast.error(error.message);
                  else setEditingId(null);
                }}
                onCancel={() => setEditingId(null)}
                lang={lang}
              />
            ) : (
              <GlossaryEntryRow
                key={entry.id}
                entry={entry}
                onEdit={() => setEditingId(entry.id)}
                onDelete={() => handleDelete(entry.id)}
              />
            ),
          )}

          {adding && (
            <div
              className="grid grid-cols-[1fr,2fr,auto] gap-2 items-start pt-2 border-t"
              style={{ borderColor: "var(--border)" }}
            >
              <input
                className="input-field text-sm"
                placeholder={t(lang, "term")}
                value={newTerm}
                onChange={(e) => setNewTerm(e.target.value)}
                autoFocus
                data-testid="glossary-new-term"
              />
              <input
                className="input-field text-sm"
                placeholder={t(lang, "definition")}
                value={newDef}
                onChange={(e) => setNewDef(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleAdd()}
                data-testid="glossary-new-def"
              />
              <div className="flex gap-1">
                <button
                  className="btn-primary px-2 py-1"
                  onClick={handleAdd}
                  data-testid="glossary-save-btn"
                >
                  <Check size={14} />
                </button>
                <button
                  className="btn-ghost px-2 py-1"
                  onClick={() => {
                    setAdding(false);
                    setNewTerm("");
                    setNewDef("");
                  }}
                >
                  <X size={14} />
                </button>
              </div>
            </div>
          )}

          {!adding && (
            <button
              className="btn-ghost text-sm"
              style={{ color: "var(--accent-yellow)" }}
              onClick={() => setAdding(true)}
              data-testid="add-term-btn"
            >
              <Plus size={13} /> {t(lang, "add_term")}
            </button>
          )}
        </div>
      )}
    </section>
  );
}

function GlossaryEntryRow({
  entry,
  onEdit,
  onDelete,
}: {
  entry: GlossaryEntry;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <div
      className="grid grid-cols-[1fr,2fr,auto] gap-3 items-start py-2 border-b"
      style={{ borderColor: "var(--border)" }}
      data-testid={`glossary-entry-${entry.id}`}
    >
      <button
        className="text-sm font-semibold text-left hover:opacity-80 transition-opacity"
        style={{ color: "var(--accent-yellow)" }}
        onClick={onEdit}
      >
        {entry.term}
      </button>
      <span className="text-sm" style={{ color: "var(--text-2)" }}>
        {entry.definition}
      </span>
      <button
        className="btn-ghost p-1"
        onClick={onDelete}
        data-testid={`glossary-delete-${entry.id}`}
      >
        <Trash2 size={12} />
      </button>
    </div>
  );
}

function GlossaryEditRow({
  entry,
  onSave,
  onCancel,
  lang,
}: {
  entry: GlossaryEntry;
  onSave: (term: string, definition: string) => void;
  onCancel: () => void;
  lang: string;
}) {
  const [term, setTerm] = useState(entry.term);
  const [definition, setDefinition] = useState(entry.definition);

  return (
    <div
      className="grid grid-cols-[1fr,2fr,auto] gap-2 items-start py-2 border-b"
      style={{ borderColor: "var(--border)" }}
    >
      <input
        className="input-field text-sm"
        value={term}
        onChange={(e) => setTerm(e.target.value)}
        autoFocus
      />
      <input
        className="input-field text-sm"
        value={definition}
        onChange={(e) => setDefinition(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && onSave(term, definition)}
        placeholder={t(lang, "definition")}
      />
      <div className="flex gap-1">
        <button
          className="btn-primary px-2 py-1"
          onClick={() => onSave(term, definition)}
        >
          <Check size={14} />
        </button>
        <button className="btn-ghost px-2 py-1" onClick={onCancel}>
          <X size={14} />
        </button>
      </div>
    </div>
  );
}
