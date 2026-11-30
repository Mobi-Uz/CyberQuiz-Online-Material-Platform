// TODO: api.leaderboard() tayyor bo'lganda shu demo ma'lumotni almashtiring
export type Row = { name: string; dept: string; correct: number; seconds: number }
export const DEMO: Row[] = [
  { name: "Aziza Karimova", dept: "IT", correct: 20, seconds: 612 },
  { name: "Jasur Rahmonov", dept: "Xavfsizlik", correct: 19, seconds: 548 },
  { name: "Dilnoza Yusupova", dept: "Moliya", correct: 19, seconds: 703 },
  { name: "Sardor Tursunov", dept: "Marketing", correct: 18, seconds: 655 },
  { name: "Madina Aliyeva", dept: "HR", correct: 18, seconds: 790 },
  { name: "Bobur Ismoilov", dept: "IT", correct: 17, seconds: 601 },
  { name: "Nodira Saidova", dept: "Savdo", correct: 16, seconds: 842 },
  { name: "Otabek Nazarov", dept: "Logistika", correct: 15, seconds: 910 },
]
export const fmtTime = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`