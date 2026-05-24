import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type AnyObj = Record<string, any>;

export function useBooks() {
  const [books, setBooks] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchBooks = useCallback(async () => {
    setLoading(true);
    const res: AnyObj = await supabase
      .from("books")
      .select("*, book_tags(tag_id, tags(id,name,color))")
      .order("created_at", { ascending: false });
    const { data, error: err } = res;
    if (err) setError(err.message);
    else setBooks(data || []);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchBooks();
  }, [fetchBooks]);

  const createBook = useCallback(
    async (payload: AnyObj) => {
      const {
        data: { user },
      }: AnyObj = await supabase.auth.getUser();
      if (!user) return { error: { message: "not authenticated" } };
      const insert = { ...payload, user_id: user.id };
      const res: AnyObj = await supabase
        .from("books")
        .insert(insert)
        .select()
        .single();
      const { data, error } = res;
      if (!error) await fetchBooks();
      return { data, error };
    },
    [fetchBooks],
  );

  const updateBook = useCallback(async (id: any, patch: AnyObj) => {
    const res: AnyObj = await supabase
      .from("books")
      .update(patch)
      .eq("id", id)
      .select()
      .single();
    const { data, error } = res;
    if (!error) {
      setBooks((prev) =>
        prev.map((b: AnyObj) => (b.id === id ? { ...b, ...data } : b)),
      );
    }
    return { data, error };
  }, []);

  const deleteBook = useCallback(async (id: any) => {
    const { error } = await supabase.from("books").delete().eq("id", id);
    if (!error) setBooks((prev) => prev.filter((b) => b.id !== id));
    return { error };
  }, []);

  const getBook = useCallback(async (id: any) => {
    const res: AnyObj = await supabase
      .from("books")
      .select("*, book_tags(tag_id, tags(id,name,color))")
      .eq("id", id)
      .maybeSingle();
    const { data, error } = res;
    return { data, error };
  }, []);

  return {
    books,
    loading,
    error,
    fetchBooks,
    createBook,
    updateBook,
    deleteBook,
    getBook,
  };
}
