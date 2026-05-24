export interface GlossaryEntry {
  id: string;
  book_id: string;
  term: string;
  definition: string;
  created_at: string;
}

export interface ChapterQuote {
  id: string;
  chapter_id: string;
  quote_text: string;
  created_at: string;
}
