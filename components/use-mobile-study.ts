"use client";
import { useSyncExternalStore } from "react";
import { mobileStudyQuery } from "@/lib/mobile-study";

function subscribe(callback: () => void) {
  const media = window.matchMedia(mobileStudyQuery);
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}
function isMobile() { return window.matchMedia(mobileStudyQuery).matches; }
function isServerMobile() { return false; }

export function useMobileStudy() {
  return useSyncExternalStore(subscribe, isMobile, isServerMobile);
}
