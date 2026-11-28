"use client";

import { useI18n } from "@/lib/i18n";

export default function LanguageToggleButton() {
  const { locale, setLocale } = useI18n();
  const isZh = locale === "zh-CN";

  return (
    <button
      type="button"
      onClick={() => setLocale(isZh ? "en" : "zh-CN")}
      className="flex size-9 items-center justify-center rounded-md border text-xs font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
      aria-label={isZh ? "Switch to English" : "切换到中文"}
      title={isZh ? "Switch to English" : "切换到中文"}
    >
      {isZh ? "EN" : "中"}
    </button>
  );
}
