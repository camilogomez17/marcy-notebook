export const sections = [
  { slug: "bookshelf", title: "Bookshelf", description: "Read the curriculum books." },
  { slug: "videos", title: "Videos", description: "Watch full-length lessons." },
  { slug: "quizzes", title: "Quizzes", description: "Check your understanding." },
  { slug: "reels", title: "Reels", description: "Review concepts in short clips." },
] as const;

export const studySections = sections.filter((section) => section.slug !== "bookshelf");
