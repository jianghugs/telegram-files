"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import zhCN from "./locales/zh-CN.json";
import { setCurrentLocale, t as moduleT } from "./locale";

export type { Locale } from "./locale";
export { getLocale, t } from "./locale";

const STORAGE_KEY = "tgfiles.locale";

const detectLocale = (): "en" | "zh-CN" => {
  if (typeof window === "undefined") return "en";
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "zh-CN" || saved === "en") return saved;
  } catch {
    // ignore storage access errors
  }
  if (
    typeof navigator !== "undefined" &&
    (navigator.language ?? "").toLowerCase().startsWith("zh")
  ) {
    return "zh-CN";
  }
  return "en";
};

interface I18nContextValue {
  locale: "en" | "zh-CN";
  setLocale: (l: "en" | "zh-CN") => void;
  t: (key: string, vars?: Record<string, string | number>) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export const I18nProvider = ({ children }: { children: React.ReactNode }) => {
  const [locale, setLocaleState] = useState<"en" | "zh-CN">(detectLocale);

  setCurrentLocale(locale);

  const setLocale = useCallback((l: "en" | "zh-CN") => {
    setLocaleState(l);
    setCurrentLocale(l);
    try {
      localStorage.setItem(STORAGE_KEY, l);
    } catch {
      // ignore storage access errors
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale === "zh-CN" ? "zh-CN" : "en";
  }, [locale]);

  const t = useCallback(
    (key: string, vars?: Record<string, string | number>) => {
      const dict = (locale === "zh-CN" ? zhCN : {}) as Record<string, string>;
      let text = dict[key] ?? key;
      if (vars) {
        for (const [k, v] of Object.entries(vars)) {
          text = text.replaceAll(`{${k}}`, String(v));
        }
      }
      return text;
    },
    [locale],
  );

  return (
    <I18nContext.Provider value={{ locale, setLocale, t }}>
      {children}
    </I18nContext.Provider>
  );
};

export const useI18n = () => {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error("useI18n must be used within I18nProvider");
  }
  return ctx;
};

// keep module t referenced so bundlers don't tree-shake the side-effect import
void moduleT;
