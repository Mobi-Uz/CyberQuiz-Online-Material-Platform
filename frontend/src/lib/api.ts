export type MediaType = "none" | "image" | "youtube"

export type QuizQuestion = {
  order: number
  question_id: number
  text: string
  options: Record<string, string>
  selected: string | null
  media_type?: MediaType
  media_url?: string | null
}

export type TestStatus = "none" | "in_progress" | "submitted" | "auto_submitted"

export type Me = {
  user: { id: number; email: string; phone: string; full_name: string; department: string, avatar: string; }
  test: { status: TestStatus; attempt_id: number | null; ends_at: string | null }
}

export type Result = {
  status: string
  full_name: string
  department: string
  correct_count: number
  incorrect_count: number
  score_percent: number
  total_questions: number
  duration_seconds: number
  submitted_at: string | null
}

export class ApiError extends Error {
  status: number
  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}



export type LeaderboardRow = {
  place: number
  id: number
  full_name: string
  department: string
  correct_count: number
  incorrect_count: number
  total_questions: number
  score_percent: number
  duration_seconds: number
  is_me: boolean
}

export type LeaderboardResponse = {
  my_result: {
    place: number | null
    correct_count: number
    total_questions: number
    duration_seconds: number
    score_percent: number
  }
  stats: {
    total_participants: number
    avg_score: number
    avg_time: number
    max_score: number
  }
  my_neighbors: LeaderboardRow[]
  rating: LeaderboardRow[]
}




async function req<T>(path: string, init?: RequestInit): Promise<T> {
  const r = await fetch("/api" + path, { headers: { "Content-Type": "application/json" }, ...init })
  const data = await r.json().catch(() => ({}))
  if (!r.ok) throw new ApiError((data as { error?: string }).error || "Xatolik yuz berdi", r.status)
  return data as T
}




export const api = {
  config: () => req<{ email_domain: string }>("/auth/config"),
  login: (b: {
  email: string
  phone: string
  full_name?: string
  department?: string
  avatar?: string
}) =>
  req<Me | { needs_profile: true }>("/auth/login", {
    method: "POST",
    body: JSON.stringify(b),
  }),
  me: () => req<Me>("/auth/me"),
  logout: () => req<{ ok: boolean }>("/auth/logout", { method: "POST" }),
  start: () => req<{ attempt_id: number; ends_at: string }>("/auth/start", { method: "POST", body: "{}" }),
  questions: (lang: "ru" | "uz" = "ru") =>
  req<{
    attempt_id: number
    ends_at: string
    questions: QuizQuestion[]
  }>(`/quiz/questions?lang=${lang}`),
  
  answer: (question_id: number, selected_option: string) =>
    req<{ ok: boolean }>("/quiz/answer", { method: "POST", body: JSON.stringify({ question_id, selected_option }) }),
  submit: () => req<{ status: string }>("/quiz/submit", { method: "POST" }),
  result: () => req<Result>("/quiz/result"),
  leaderboard: () => req<LeaderboardResponse>("/quiz/leaderboard"),
  updateProfile: (b: { avatar: string }) =>
    req<Me>("/auth/profile", { method: "POST", body: JSON.stringify(b) }),
}