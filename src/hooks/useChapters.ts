import { useCallback, useEffect, useRef, useState } from "react";
import { supabase } from "@/lib/supabase";

type AnyObj = Record<string, any>;

export function useChapters(bookId: any) {
  const [chapters, setChapters] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchChapters = useCallback(async () => {
    if (!bookId) return;
    setLoading(true);
    const res: AnyObj = await supabase
      .from("chapters")
      .select("*")
      .eq("book_id", bookId)
      .order("chapter_number", { ascending: true });
    setChapters(res.data || []);
    setLoading(false);
  }, [bookId]);

  useEffect(() => {
    fetchChapters();
  }, [fetchChapters]);

  const upsertChapter = useCallback(
    async (payload: AnyObj) => {
      const row = { ...payload, book_id: bookId };
      const res: AnyObj = await supabase
        .from("chapters")
        .upsert(row, { onConflict: "book_id,chapter_number" })
        .select()
        .single();
      const { data, error } = res;
      if (!error) {
        setChapters((prev) => {
          const idx = prev.findIndex(
            (c: AnyObj) => c.chapter_number === data.chapter_number,
          );
          if (idx === -1)
            return [...prev, data].sort(
              (a, b) => a.chapter_number - b.chapter_number,
            );
          const copy = [...prev];
          copy[idx] = data;
          return copy;
        });
      }
      return { data, error };
    },
    [bookId],
  );

  const deleteChapter = useCallback(async (id: any) => {
    const { error } = await supabase.from("chapters").delete().eq("id", id);
    if (!error) setChapters((prev) => prev.filter((c: AnyObj) => c.id !== id));
    return { error };
  }, []);

  return { chapters, loading, fetchChapters, upsertChapter, deleteChapter };
}

// Debounced autosave helper returning [status, triggerSave]
// status: 'idle' | 'saving' | 'saved'
export function useAutosave<T extends any[]>(
  save: (...args: T) => Promise<any>,
  delay = 1000,
): [string, (...args: T) => void] {
  const [status, setStatus] = useState<"idle" | "saving" | "saved">("idle");
  const timer = useRef<number | null>(null);
  const latestArgs = useRef<T | null>(null);

  const trigger = useCallback(
    (...args: T) => {
      latestArgs.current = args;
      setStatus("saving");
      if (timer.current) window.clearTimeout(timer.current);
      timer.current = window.setTimeout(async () => {
        const res = await (save as any)(
          ...(latestArgs.current as unknown as T),
        );
        if (res?.error) setStatus("idle");
        else {
          setStatus("saved");
          setTimeout(() => setStatus("idle"), 1500);
        }
      }, delay) as unknown as number;
    },
    [save, delay],
  );

  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current);
    },
    [],
  );

  return [status, trigger];
}
