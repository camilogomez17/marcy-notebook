import Terminal from "@/components/terminal";

const resources = [
  { title: "Python Path", href: "/game", detail: "Swipe challenges" },
  { title: "Study Reels", href: "/reels", detail: "Swipe through lessons" },
  { title: "Bookshelf", href: "/bookshelf" },
  { title: "GitHub", href: "https://github.com/repos?q=owner%3A%40me" },
  { title: "Vercel", href: "https://vercel.com/dashboard" },
  { title: "Marcy LMS", href: "https://mls-lms.vercel.app/dashboard" },
  { title: "GitBook", href: "https://marcylabschool.gitbook.io/swe" },
  { title: "Calendar", href: "https://calendar.google.com/calendar/u/0/r" },
  { title: "Gmail", href: "https://mail.google.com/" },
];

export default function Home() {
  return <Terminal rows={resources} />;
}
