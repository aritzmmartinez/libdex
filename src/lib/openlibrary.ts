export async function findCover(
  title: string,
  author?: string,
): Promise<string | null> {
  if (!title) return null;
  try {
    const q = new URLSearchParams({
      title,
      author: author || "",
      limit: "1",
    });
    const res = await fetch(
      `https://openlibrary.org/search.json?${q.toString()}`,
    );
    if (!res.ok) return null;
    const json: any = await res.json();
    const doc = json?.docs?.[0];
    if (!doc) return null;
    if (doc.cover_i) {
      return `https://covers.openlibrary.org/b/id/${doc.cover_i}-L.jpg`;
    }
    if (doc.isbn?.[0]) {
      return `https://covers.openlibrary.org/b/isbn/${doc.isbn[0]}-L.jpg`;
    }
    return null;
  } catch {
    return null;
  }
}
