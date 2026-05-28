"use client";

import { useEffect } from "react";
import { useAppSelector } from "../store/hooks";

export default function ClientThemeSync() {
  const isDarkMode = useAppSelector((s) => s.ui.isDarkMode);

  useEffect(() => {
    const root = window.document.documentElement;
    if (isDarkMode) {
      root.classList.add("dark");
      root.classList.remove("light");
    } else {
      root.classList.add("light");
      root.classList.remove("dark");
    }
  }, [isDarkMode]);

  return null;
}
