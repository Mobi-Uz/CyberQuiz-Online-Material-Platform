export type Result = {
  id: number; 
  full_name: string; 
  avatar?: string | null
  department: string; 
  status: string
  correct_count: number; 
  incorrect_count: number; 
  score_percent: number
  total_questions?: number; 
  duration_seconds: number
  started_at?: string | null; 
  submitted_at: string | null
}
export type RatingRow = Result & { place: number }
export type Detail = {
  order: number; question: string; options: Record<string, string>
  correct_option: string; selected_option: string | null; is_correct: boolean | null
  difficulty?: string; media_type?: string; media_url?: string | null
}
export type LogEvent = {
  attempt_id: number; type: "start" | "submit" | "auto_submit"; full_name: string
  department: string; ip: string | null; user_agent: string | null; at: string
}
export type Difficulty = "easy" | "medium" | "hard"
export type Question = {
  id: number; text: string; option_a: string; option_b: string; option_c: string; option_d: string
  correct_option: string; difficulty: Difficulty; is_active: boolean; used: number
  media_type: "none" | "image" | "youtube"; media_url: string | null
}
export type QuestionInput = Partial<Omit<Question, "id" | "used" | "media_type" | "media_url">> & { media_url?: string }
export type QuizSettings = {
  questions_per_attempt: number; duration_minutes: number; mode: "difficulty" | "random"
  hard_min: number; hard_max: number; medium_min: number; medium_max: number
  email_domain?: string
}
export type QStat = { id: number; text: string; answered: number; correct: number; accuracy: number }

async function req<T>(path: string, init?: RequestInit): Promise<T> {
  const r = await fetch("/api/admin" + path, {
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    ...init,
  })
  const data = await r.json().catch(() => ({}))
  if (!r.ok) throw new Error(data.error || "Xatolik yuz berdi")
  return data
}

export const api = {
  login: (username: string, password: string) =>
    req<{ ok: boolean }>("/login", { method: "POST", body: JSON.stringify({ username, password }) }),
  logout: () => req("/logout", { method: "POST" }),
  me: () => req<{ is_admin: boolean }>("/me"),
  results: () => req<{ results: Result[] }>("/results").then((r) => r.results),
  rating: () => req<{ rating: RatingRow[] }>("/rating").then((r) => r.rating),
  attempt: (id: number) => req<{ attempt: Result; details: Detail[] }>(`/attempt/${id}`),
  questionStats: () => req<{ questions: QStat[] }>("/question-stats").then((r) => r.questions),
  questions: () => req<{ questions: Question[]; counts: { total: number; active: number; easy: number; medium: number; hard: number } }>("/questions"),
  createQuestion: (b: QuestionInput) => req("/questions", { method: "POST", body: JSON.stringify(b) }),
  updateQuestion: (id: number, b: QuestionInput) => req(`/questions/${id}`, { method: "PUT", body: JSON.stringify(b) }),
  deleteQuestion: (id: number) => req<{ ok: boolean; archived: boolean }>(`/questions/${id}`, { method: "DELETE" }),
  bulkCreateQuestions: (questions: QuestionInput[]) =>
    req<{ created: number; skipped: number; errors: { row: number; error: string }[] }>("/questions/bulk", { method: "POST", body: JSON.stringify({ questions }) }),
  bulkUpdateQuestions: (ids: number[], changes: { difficulty?: Difficulty; is_active?: boolean }) =>
    req("/questions/bulk-update", { method: "POST", body: JSON.stringify({ ids, ...changes }) }),
  quizSettings: () => req<{ settings: QuizSettings; pools: { easy: number; medium: number; hard: number }; active_total: number }>("/settings"),
  saveQuizSettings: (b: QuizSettings) => req("/settings", { method: "PUT", body: JSON.stringify(b) }),
  uploadMedia: (file: File) => {
    const fd = new FormData()
    fd.append("file", file)
    return req<{ url: string }>("/upload", { method: "POST", body: fd, headers: {} })
  },
  exportPdfUrl: (kind: "results" | "rating", lang: string) => `/api/admin/export/pdf?kind=${kind}&lang=${lang}`,
  attemptPdfUrl: (id: number, lang: string) => `/api/admin/attempt/${id}/pdf?lang=${lang}`,
  logs: () => req<{ logs: LogEvent[] }>("/logs").then((r) => r.logs),
  exportUrl: "/api/admin/export",
}

// ---- O'zbekcha (lotin) sana/vaqt: brauzer tiliga bog'liq emas ----
const p2 = (n: number) => String(n).padStart(2, "0")

export const fmtTime = (s: number | null | undefined) => {
  if (!s && s !== 0) return "—"
  return `${Math.floor(s / 60)}:${p2(s % 60)}`
}
export const fmtDate = (iso?: string | null) => {
  if (!iso) return "—"
  const d = new Date(iso)
  return `${p2(d.getDate())}.${p2(d.getMonth() + 1)}.${d.getFullYear()} ${p2(d.getHours())}:${p2(d.getMinutes())}`
}