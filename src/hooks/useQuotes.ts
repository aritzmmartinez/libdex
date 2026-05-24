import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import type { ChapterQuote } from "@/types";

export function useQuotes(chapterId: string | undefined) {
  const [quotes, setQuotes] = useState<ChapterQuote[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchQuotes = useCallback(async () => {
    if (!chapterId) {
      setQuotes([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data } = await supabase
      .from("chapter_quotes")
      .select("*")
      .eq("chapter_id", chapterId)
      .order("created_at", { ascending: true });
    setQuotes(data ?? []);
    setLoading(false);
  }, [chapterId]);

  useEffect(() => {
    fetchQuotes();
  }, [fetchQuotes]);

  const addQuote = useCallback(
    async (quoteText: string) => {
      if (!chapterId) return { error: { message: "no chapter id" } };
      const { data, error } = await supabase
        .from("chapter_quotes")
        .insert({ chapter_id: chapterId, quote_text: quoteText.trim() })
        .select()
        .single();
      if (!error && data) setQuotes((prev) => [...prev, data]);
      return { data, error };
    },
    [chapterId],
  );

  const deleteQuote = useCallback(async (id: string) => {
    const { error } = await supabase
      .from("chapter_quotes")
      .delete()
      .eq("id", id);
    if (!error) setQuotes((prev) => prev.filter((q) => q.id !== id));
    return { error };
  }, []);

  return { quotes, loading, addQuote, deleteQuote };
}
