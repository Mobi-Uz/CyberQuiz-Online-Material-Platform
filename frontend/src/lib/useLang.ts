import { useI18n } from "./i18n"

export type Lang = "uz" | "ru"
export type Bi = { uz: string; ru: string }

/**
 * Joriy tilni aniqlaydi. Sizning i18n.tsx ingizga tegmaslik uchun:
 * "nav.login" kaliti ruschada kirilcha ("Войти") bo'ladi, o'zbekchada lotin ("Kirish").
 * useI18n() ni chaqirgani uchun til almashganda komponent o'zi qayta chiziladi.
 */
export function useLang(): Lang {
  const { t } = useI18n()
  return /[а-яё]/i.test(t("nav.login")) ? "ru" : "uz"
}