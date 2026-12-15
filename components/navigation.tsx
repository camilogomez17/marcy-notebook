"use client";
import { createContext, useContext } from "react";
import { useRouter } from "next/navigation";
export const Navigation = createContext<{
  open: (href: string) => boolean;
  status: string[];
}>({ open: () => false, status: [] });
export function useNotebookRouter() {
  const router = useRouter();
  const { open } = useContext(Navigation);
  return {
    push(href: string) {
      if (!open(href)) router.push(href);
    },
  };
}
