export const ROUTES = {
  HOME: "/",
  LOGIN: "/login",
  LIBRARY: "/library",
  SETTINGS: "/settings",
  BOOK: (id?: string) => (id ? `/book/${id}` : "/book/:id"),
  BOOK_PARAM: "/book/:id",
} as const;

export default ROUTES;
