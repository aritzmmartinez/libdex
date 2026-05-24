import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import type { GlossaryEntry } from "@/types";

export function useGlossary(bookId: string | undefined) {
  const [entries, setEntries] = useState<GlossaryEntry[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchEntries = useCallback(async () => {
    if (!bookId) return;
    setLoading(true);
    const { data } = await supabase
      .from("glossary_entries")
      .select("*")
      .eq("book_id", bookId)
      .order("created_at", { ascending: true });
    setEntries(data ?? []);
    setLoading(false);
  }, [bookId]);

  useEffect(() => {
    fetchEntries();
  }, [fetchEntries]);

  const addEntry = useCallback(
    async (term: string, definition: string) => {
      if (!bookId) return { error: { message: "no book id" } };
      const { data, error } = await supabase
        .from("glossary_entries")
        .insert({ book_id: bookId, term: term.trim(), definition: definition.trim() })
        .select()
        .single();
      if (!error && data) setEntries((prev) => [...prev, data]);
      return { data, error };
    },
    [bookId],
  );

  const updateEntry = useCallback(
    async (id: string, patch: { term?: string; definition?: string }) => {
      const { data, error } = await supabase
        .from("glossary_entries")
        .update(patch)
        .eq("id", id)
        .select()
        .single();
      if (!error && data) {
        setEntries((prev) => prev.map((e) => (e.id === id ? data : e)));
      }
      return { data, error };
    },
    [],
  );

  const deleteEntry = useCallback(async (id: string) => {
    const { error } = await supabase
      .from("glossary_entries")
      .delete()
      .eq("id", id);
    if (!error) setEntries((prev) => prev.filter((e) => e.id !== id));
    return { error };
  }, []);

  return { entries, loading, addEntry, updateEntry, deleteEntry };
}
