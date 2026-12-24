"use client";
import { createContext, useContext } from "react";
import type { Bundle } from "@/lib/notebook";
import { useRouter } from "next/navigation";
export const Navigation = createContext<{
  data?: Bundle;
  mobile: boolean;
  open: (href: string) => boolean;
  status: string[];
}>({ open: () => false, status: [], mobile: false });
export function useNotebookRouter() {
  const router = useRouter();
  const { open } = useContext(Navigation);
  return {
    push(href: string) {
      if (!open(href)) router.push(href);
    },
  };
}
