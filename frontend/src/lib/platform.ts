import type { Bi } from "./useLang"

export const NAV: { href: string; label: Bi }[] = [
  { href: "#platform", label: { uz: "Platforma", ru: "Платформа" } },
  { href: "#features", label: { uz: "Imkoniyatlar", ru: "Возможности" } },
  { href: "#how", label: { uz: "Qanday ishlaydi", ru: "Как это работает" } },
  { href: "#faq", label: { uz: "Savol-javob", ru: "Вопросы" } },
]

export const HERO = {
  badge: { uz: "Jamoalar uchun quiz platforma", ru: "Quiz-платформа для команд" },
  l1: { uz: "Bilimni o'lchang —", ru: "Измеряйте знания —" },
  l2: { uz: "jonli reytingda.", ru: "в живом рейтинге." },
  sub: {
    uz: "CyberQuiz — savollar bazasi, aqlli qiyinlik aralashtirish, anti-cheat himoya, real vaqt reyting va sertifikatlarni birlashtirgan quiz platforma.",
    ru: "CyberQuiz — платформа для квизов: база вопросов, умное смешивание сложности, античит-защита, рейтинг в реальном времени и сертификаты.",
  },
  cta: { uz: "Platformani boshlash", ru: "Начать работу" },
  more: { uz: "Imkoniyatlarni ko'rish", ru: "Смотреть возможности" },
  hint: { uz: "↑ O'ynab ko'ring: javob bering va reytingda ko'tariling", ru: "↑ Попробуйте: отвечайте и поднимайтесь в рейтинге" },
}

export const ARENA = {
  live: { uz: "JONLI", ru: "LIVE" },
  board: { uz: "Jonli reyting", ru: "Живой рейтинг" },
  people: { uz: "ishtirokchi", ru: "участников" },
  you: { uz: "Siz", ru: "Вы" },
  quick: { uz: "Tezkor savol", ru: "Блиц-вопрос" },
  streak: { uz: "Seriya", ru: "Серия" },
  again: { uz: "Qayta o'ynash", ru: "Играть снова" },
  finish: { uz: "Siz hozir {n}-o'rindasiz!", ru: "Вы сейчас на {n}-м месте!" },
  questions: [
    { q: { uz: "Qaysi parol eng xavfsiz?", ru: "Какой пароль самый надёжный?" },
      opts: [{ uz: "123456", ru: "123456" }, { uz: "Uzun parol-ibora", ru: "Длинная фраза-пароль" }, { uz: "Tug'ilgan kunim", ru: "Моя дата рождения" }], ok: 1 },
    { q: { uz: "2FA nima?", ru: "Что такое 2FA?" },
      opts: [{ uz: "Ikkita parol", ru: "Два пароля" }, { uz: "Ikkinchi himoya qatlami", ru: "Второй уровень защиты" }, { uz: "Antivirus turi", ru: "Вид антивируса" }], ok: 1 },
    { q: { uz: "Notanish havola kelsa nima qilasiz?", ru: "Что делать с незнакомой ссылкой?" },
      opts: [{ uz: "Bosib ko'raman", ru: "Нажму и посмотрю" }, { uz: "Manzilni tekshiraman", ru: "Проверю адрес" }, { uz: "Forward qilaman", ru: "Перешлю коллегам" }], ok: 1 },
    { q: { uz: "VPN nimani himoya qiladi?", ru: "Что защищает VPN?" },
      opts: [{ uz: "Internet trafigini", ru: "Интернет-трафик" }, { uz: "Ekran yorqinligini", ru: "Яркость экрана" }, { uz: "Printerni", ru: "Принтер" }], ok: 0 },
  ] as { q: Bi; opts: Bi[]; ok: number }[],
}

export const MARQUEE: Bi[] = [
  { uz: "Rasm, GIF va video savollar", ru: "Вопросы с фото, GIF и видео" },
  { uz: "Aqlli qiyinlik aralashtirish", ru: "Умное смешивание сложности" },
  { uz: "Anti-cheat himoya", ru: "Античит-защита" },
  { uz: "Real vaqt reyting", ru: "Рейтинг в реальном времени" },
  { uz: "PDF · Excel · CSV hisobot", ru: "Отчёты PDF · Excel · CSV" },
  { uz: "UZ / RU tillari", ru: "Языки UZ / RU" },
  { uz: "Qorong'u va yorug' rejim", ru: "Тёмная и светлая тема" },
  { uz: "Sertifikatlar", ru: "Сертификаты" },
  { uz: "CSV orqali ommaviy import", ru: "Массовый импорт из CSV" },
]

export const STATS: { n: number; suffix: string; label: Bi }[] = [
  { n: 100, suffix: "+", label: { uz: "savol bazasi", ru: "вопросов в базе" } },
  { n: 3, suffix: "", label: { uz: "qiyinlik darajasi", ru: "уровня сложности" } },
  { n: 2, suffix: "", label: { uz: "til: UZ va RU", ru: "языка: UZ и RU" } },
  { n: 3, suffix: "", label: { uz: "hisobot formati", ru: "формата отчётов" } },
]

export const PLATFORM = {
  title: { uz: "Bitta platforma — uchta rol", ru: "Одна платформа — три роли" },
  sub: { uz: "Administrator yaratadi, ishtirokchi topshiradi, rahbar tahlil qiladi.", ru: "Администратор создаёт, участник проходит, руководитель анализирует." },
}

export const ROLES: { id: "admin" | "player" | "lead"; label: Bi; title: Bi; points: Bi[] }[] = [
  { id: "admin", label: { uz: "Administrator", ru: "Администратор" },
    title: { uz: "Savollarni boshqaring, sozlang, eksport qiling", ru: "Управляйте вопросами, настраивайте, выгружайте" },
    points: [
      { uz: "Savollarni qo'shing yoki CSV orqali yuzlab import qiling", ru: "Добавляйте вопросы или импортируйте сотни из CSV" },
      { uz: "Har bir savolga qiyinlik va rasm/video biriktiring", ru: "Задавайте сложность и прикрепляйте фото/видео" },
      { uz: "Test davomiyligi va qiyinlik taqsimotini sozlang", ru: "Настраивайте длительность и распределение сложности" },
      { uz: "Natijalarni Excel va PDF ga yuklab oling", ru: "Выгружайте результаты в Excel и PDF" },
    ] },
  { id: "player", label: { uz: "Ishtirokchi", ru: "Участник" },
    title: { uz: "Tez kiring, topshiring, reytingda ko'tariling", ru: "Быстро входите, проходите, поднимайтесь в рейтинге" },
    points: [
      { uz: "Pochta va telefon bilan kirish — parolsiz", ru: "Вход по почте и телефону — без пароля" },
      { uz: "Test istalgan qurilmada davom ettiriladi", ru: "Тест продолжается на любом устройстве" },
      { uz: "Natija, jonli reyting va sertifikat — darhol", ru: "Результат, живой рейтинг и сертификат — сразу" },
      { uz: "Avatar, til va mavzu sozlamalari", ru: "Аватар, язык и тема оформления" },
    ] },
  { id: "lead", label: { uz: "Rahbar", ru: "Руководитель" },
    title: { uz: "Jamoa bilimini aniq raqamlarda ko'ring", ru: "Видьте уровень знаний команды в цифрах" },
    points: [
      { uz: "Bo'limlar bo'yicha o'rtacha natija", ru: "Средний результат по отделам" },
      { uz: "Eng qiyin savollar va zaif mavzular", ru: "Самые сложные вопросы и слабые темы" },
      { uz: "Qatnashish foizi va faollik dinamikasi", ru: "Доля участия и динамика активности" },
      { uz: "Adolatli reyting: to'g'ri javob → vaqt → foiz", ru: "Честный рейтинг: верные ответы → время → процент" },
    ] },
]

export const LEVELS = {
  easy: { uz: "Oson", ru: "Лёгкий" },
  medium: { uz: "O'rta", ru: "Средний" },
  hard: { uz: "Qiyin", ru: "Сложный" },
}

export const MOCK = {
  admin: { uz: "Savollar bazasi", ru: "База вопросов" },
  player: { uz: "Savol 7 / 20", ru: "Вопрос 7 / 20" },
  lead: { uz: "Bo'limlar bo'yicha natija", ru: "Результаты по отделам" },
  import: { uz: "CSV import", ru: "Импорт CSV" },
  depts: [
    { uz: "IT", ru: "ИТ", v: 92 }, { uz: "Kadrlar", ru: "Кадры", v: 78 },
    { uz: "Moliya", ru: "Финансы", v: 85 }, { uz: "Marketing", ru: "Маркетинг", v: 64 },
  ] as { uz: string; ru: string; v: number }[],
  avg: { uz: "O'rtacha", ru: "Среднее" },
  part: { uz: "Qatnashish", ru: "Участие" },
}

export const MIXER = {
  title: { uz: "Har bir ishtirokchiga — o'zgacha to'plam", ru: "Каждому участнику — свой набор" },
  sub: {
    uz: "Qiyin savollar soni har bir ishtirokchi uchun oraliqdan tasodifiy tanlanadi va savollar aralash tartibda beriladi. Ikki xodimda bir xil test tushmaydi.",
    ru: "Число сложных вопросов выбирается случайно из диапазона для каждого участника, а вопросы выдаются вперемешку. Два сотрудника не получают одинаковый тест.",
  },
  who: { uz: "Ishtirokchi", ru: "Участник" },
  shuffle: { uz: "Qayta aralashtirish", ru: "Перемешать снова" },
}

export const FEATURES: { key: string; title: Bi; desc: Bi }[] = [
  { key: "media", title: { uz: "Multimedia savollar", ru: "Мультимедийные вопросы" }, desc: { uz: "Rasm, GIF va YouTube video — savol esda qoladigan bo'ladi.", ru: "Фото, GIF и YouTube-видео — вопросы, которые запоминаются." } },
  { key: "mix", title: { uz: "Aqlli aralashtirish", ru: "Умное смешивание" }, desc: { uz: "Oson, o'rta va qiyin savollar sozlangan nisbatda tushadi.", ru: "Лёгкие, средние и сложные вопросы по заданной пропорции." } },
  { key: "cheat", title: { uz: "Anti-cheat himoya", ru: "Античит-защита" }, desc: { uz: "Copy/paste, screenshot va oyna almashtirish nazorati.", ru: "Контроль копирования, скриншотов и переключения окон." } },
  { key: "rank", title: { uz: "Adolatli jonli reyting", ru: "Честный живой рейтинг" }, desc: { uz: "To'g'ri javoblar soni, sarflangan vaqt va foiz bo'yicha. Podium, o'rningiz va yaqin raqiblaringiz ko'rinadi.", ru: "По числу верных ответов, времени и проценту. Подиум, ваше место и ближайшие соперники." } },
  { key: "report", title: { uz: "Hisobotlar", ru: "Отчёты" }, desc: { uz: "Excel, PDF va CSV — bir bosishda.", ru: "Excel, PDF и CSV — одним нажатием." } },
  { key: "cert", title: { uz: "Sertifikat va profil", ru: "Сертификат и профиль" }, desc: { uz: "Natija sertifikati, avatar va shaxsiy kabinet.", ru: "Сертификат, аватар и личный кабинет." } },
  { key: "lang", title: { uz: "Ikki til, ikki mavzu", ru: "Два языка, две темы" }, desc: { uz: "UZ/RU tillari va qorong'u/yorug' rejim — platformaning istalgan joyida.", ru: "Языки UZ/RU и тёмная/светлая тема — на любой странице платформы." } },
]

export const STEPS: { t: Bi; d: Bi }[] = [
  { t: { uz: "Bazani yarating", ru: "Создайте базу" }, d: { uz: "Savollarni qo'lda yoki CSV orqali qo'shing, qiyinlik va media belgilang.", ru: "Добавьте вопросы вручную или из CSV, задайте сложность и медиа." } },
  { t: { uz: "Qoidalarni sozlang", ru: "Настройте правила" }, d: { uz: "Savollar soni, davomiylik va qiyinlik taqsimoti — bir joyda.", ru: "Число вопросов, длительность и распределение сложности — в одном месте." } },
  { t: { uz: "Ishtirokchilar topshiradi", ru: "Участники проходят" }, d: { uz: "Kirish, halollik qoidalari, taymer va himoyalangan test.", ru: "Вход, правила честности, таймер и защищённый тест." } },
  { t: { uz: "Natijani tahlil qiling", ru: "Анализируйте результаты" }, d: { uz: "Reyting, dashboard, loglar va hisobotlar.", ru: "Рейтинг, дашборд, логи и отчёты." } },
]

export const USECASES: { t: Bi; d: Bi }[] = [
  { t: { uz: "Xodimlar attestatsiyasi", ru: "Аттестация сотрудников" }, d: { uz: "Bilim darajasini adolatli va bir xil mezonda baholang.", ru: "Оценивайте знания по единым и честным критериям." } },
  { t: { uz: "Kiberxavfsizlik treningi", ru: "Тренинг по кибербезопасности" }, d: { uz: "Phishing, parollar va xavfsiz ish odatlari bo'yicha test.", ru: "Тесты по фишингу, паролям и безопасным привычкам." } },
  { t: { uz: "Onboarding va kirish testi", ru: "Онбординг и входной тест" }, d: { uz: "Yangi xodimlar bilimini birinchi kundanoq aniqlang.", ru: "Определяйте уровень новых сотрудников с первого дня." } },
  { t: { uz: "Korporativ viktorinalar", ru: "Корпоративные викторины" }, d: { uz: "Jonli reyting bilan musobaqa va bayram tadbirlari.", ru: "Соревнования и мероприятия с живым рейтингом." } },
]

export const FAQ: { q: Bi; a: Bi }[] = [
  { q: { uz: "Platformadan kim foydalanishi mumkin?", ru: "Кто может пользоваться платформой?" }, a: { uz: "Istalgan tashkilot: HR, o'quv markazi, IT va xavfsizlik bo'limlari. Administrator savollarni boshqaradi, xodimlar test topshiradi.", ru: "Любая организация: HR, учебные центры, ИТ и службы безопасности. Администратор управляет вопросами, сотрудники проходят тесты." } },
  { q: { uz: "Savollar qanday qo'shiladi?", ru: "Как добавляются вопросы?" }, a: { uz: "Admin panelda qo'lda yoki CSV fayl orqali yuzlab savolni bir vaqtda import qilish mumkin. Har bir savolga qiyinlik, rasm, GIF yoki video biriktiriladi.", ru: "В админ-панели вручную или из CSV — сотни вопросов за раз. К каждому вопросу можно добавить сложность, фото, GIF или видео." } },
  { q: { uz: "Natijalar qanday olinadi?", ru: "Как получить результаты?" }, a: { uz: "Dashboard, reyting, loglar va xodim bo'yicha batafsil javoblar mavjud. Hammasini Excel yoki PDF formatida yuklab olasiz.", ru: "Есть дашборд, рейтинг, логи и подробные ответы по сотруднику. Всё можно выгрузить в Excel или PDF." } },
  { q: { uz: "Halollik qanday ta'minlanadi?", ru: "Как обеспечивается честность?" }, a: { uz: "Bitta hisob — bitta urinish, server taymeri, copy/paste va oyna almashtirish nazorati. Testdan oldin halollik qoidalari tasdiqlanadi.", ru: "Одна учётная запись — одна попытка, серверный таймер, контроль копирования и переключения окон. Перед тестом подтверждаются правила честности." } },
  { q: { uz: "Telefon va planshetda ishlaydimi?", ru: "Работает ли на телефоне и планшете?" }, a: { uz: "Ha. Platforma barcha ekranlarga moslashadi, test boshqa qurilmada davom ettiriladi.", ru: "Да. Платформа адаптируется под любые экраны, тест можно продолжить на другом устройстве." } },
  { q: { uz: "Til va ko'rinishni o'zgartirsa bo'ladimi?", ru: "Можно ли менять язык и оформление?" }, a: { uz: "Ha: o'zbek va rus tillari hamda qorong'u/yorug' rejim — istalgan sahifada bir bosishda.", ru: "Да: узбекский и русский языки, тёмная и светлая темы — на любой странице одним нажатием." } },
]

export const CTA = {
  title: { uz: "Jamoangiz bilimini o'lchashga tayyormisiz?", ru: "Готовы измерить знания вашей команды?" },
  sub: { uz: "Kiring va birinchi viktorinani bir necha daqiqada ishga tushiring.", ru: "Войдите и запустите первую викторину за несколько минут." },
  foot: { uz: "Jamoalar uchun bilimni o'lchash va musobaqa platformasi.", ru: "Платформа для измерения знаний и соревнований в командах." },
  rights: { uz: "Barcha huquqlar himoyalangan.", ru: "Все права защищены." },
}