import { createContext, useContext, useState, type ReactNode } from "react"

export type Lang = "uz" | "ru"
const KEY = "cyberquiz_lang"

function initial(): Lang {
  try { const v = localStorage.getItem(KEY); if (v === "ru" || v === "uz") return v } catch { /* ignore */ }
  return "uz"
}
let current: Lang = initial()
export const getLang = () => current

// Kalit = o'zbekcha matn. O'zbekchada o'zi qaytadi, ruschada shu lug'atdan olinadi.
const RU: Record<string, string> = {
  // Navigatsiya / umumiy
  "Bosh sahifa": "Главная", "Natijalar": "Результаты", "Reyting": "Рейтинг", "Loglar": "Логи", "Sozlamalar": "Настройки",
  "Boshqaruv paneli": "Панель управления", "Kirish loglari": "Журнал входов",
  "Xayrli tong": "Доброе утро", "Xayrli kun": "Добрый день", "Xayrli kech": "Добрый вечер",
  "Admin": "Админ", "Administrator": "Администратор", "Chiqish": "Выход",
  "Yakunlangan": "Завершён", "Vaqt tugadi": "Время истекло", "Jarayonda": "В процессе",
  "Hammasi": "Все", "Yangilash": "Обновить", "Excelga yuklash": "Выгрузить в Excel",
  "Xodim": "Сотрудник", "Bo'lim": "Отдел", "Natija": "Результат", "Vaqt": "Время", "Sana": "Дата", "Holat": "Статус",
  "To'g'ri": "Верно", "Noto'g'ri": "Неверно", "Foiz": "Процент", "daqiqa": "мин", "daq": "мин", "jami": "всего",
  "Ma'lumot yo'q": "Нет данных", "Natija yo'q": "Нет результатов", "Yuklanmoqda...": "Загрузка...",
  // Xatolar (backenddan)
  "Login yoki parol noto'g'ri.": "Неверный логин или пароль.",
  "Juda ko'p urinish. 5 daqiqadan keyin qayta urinib ko'ring.": "Слишком много попыток. Повторите через 5 минут.",
  "Avtorizatsiya talab qilinadi.": "Требуется авторизация.", "Xatolik yuz berdi": "Произошла ошибка", "Topilmadi.": "Не найдено.",
  // Login
  "Xush kelibsiz": "Добро пожаловать", "Admin panelga kirish uchun ma'lumotlarni kiriting": "Введите данные для входа в панель администратора",
  "Login": "Логин", "Parol": "Пароль", "Kirish": "Войти", "Kirilmoqda...": "Вход...",
  "Xodimlarning kiberxavfsizlik bilimini boshqaring": "Управляйте знаниями сотрудников в области кибербезопасности",
  "Real vaqt statistika va grafiklar": "Статистика и графики в реальном времени",
  "Avtomatik reyting tizimi": "Автоматическая система рейтинга", "Natijalarni Excelga yuklash": "Выгрузка результатов в Excel",
  // Dashboard
  "Bugun": "Сегодня", "So'nggi 7 kun": "Последние 7 дней",
  "Ishtirokchilar": "Участники", "Test boshlaganlar": "Начавшие тест", "Yakunlaganlar": "Завершили", "ishtirokchilar": "участников",
  "Qatnashish": "Участие", "xodim": "сотрудников", "Sozlamalarda xodimlar sonini kiriting": "Укажите число сотрудников в настройках",
  "O'rtacha natija": "Средний результат", "Yakunlanganlar bo'yicha": "По завершившим", "O'rtacha vaqt": "Среднее время", "daqiqa:soniya": "мин:сек",
  "Eng yaxshi natija": "Лучший результат", "Eng tez topshirgan": "Быстрее всех",
  "Natijalar dinamikasi (%)": "Динамика результатов (%)", "Top 5 reyting": "Топ-5 рейтинга", "Hozircha natija yo'q": "Пока нет результатов",
  "To'liq reyting": "Полный рейтинг", "Holatlar nisbati": "Соотношение статусов", "Yakunlagan": "Завершили", "Vaqt tugagan": "Время вышло",
  "Natijalar taqsimoti (%)": "Распределение результатов (%)", "So'nggi 7 kun faolligi": "Активность за 7 дней",
  "Bo'limlar bo'yicha o'rtacha natija": "Средний результат по отделам", "{n} kishi": "{n} чел.",
  "Eng qiyin savollar": "Самые сложные вопросы", "{c}/{a} ta to'g'ri javob": "{c}/{a} правильных ответов",
  "Backendga /question-stats endpointini qo'shing": "Добавьте endpoint /question-stats в backend",
  "So'nggi natijalar": "Последние результаты", "Tanlangan davrda natijalar yo'q": "За выбранный период результатов нет",
  // Results
  "Ism yoki bo'lim...": "Имя или отдел...", "Barcha bo'limlar": "Все отделы", "Natijalar topilmadi": "Результаты не найдены",
  "Jami": "Всего", "Sahifa": "Страница", "Oldingi": "Назад", "Keyingi": "Далее",
  // Rating
  "O'rin": "Место", "F.I.Sh.": "Ф.И.О.", "Reyting bo'sh": "Рейтинг пуст",
  "Tartib: ko'p to'g'ri javob → kam vaqt → yuqori foiz. Faqat yakunlanganlar.": "Порядок: больше правильных ответов → меньше времени → выше процент. Только завершившие.",
  // Logs
  "Testga kirdi": "Вошёл в тест", "Testni yakunladi": "Завершил тест", "Kirganlar": "Вошедшие", "Vaqt tugaganlar": "Время истекло",
  "Jami kirishlar": "Всего входов", "Bugun kirganlar": "Вошли сегодня", "Noyob IP manzillar": "Уникальные IP-адреса",
  "Ism, bo'lim yoki IP...": "Имя, отдел или IP...", "Hodisa": "Событие", "IP manzil": "IP-адрес", "Qurilma": "Устройство",
  "Loglar topilmadi": "Логи не найдены", "Yana ko'rsatish": "Показать ещё", "Backendga /logs endpointini qo'shing": "Добавьте endpoint /logs в backend",
  // Settings
  "Xodimlar soni": "Количество сотрудников",
  "Qatnashish foizini hisoblash uchun tashkilotdagi umumiy xodimlar sonini kiriting.": "Введите общее число сотрудников организации для расчёта процента участия.",
  "Jami xodimlar": "Всего сотрудников", "Masalan: 120": "Например: 120", "Umumiy qatnashish": "Общее участие",
  "Bo'limlar bo'yicha qatnashish": "Участие по отделам",
  "Har bir bo'limdagi xodimlar sonini kiritsangiz, foiz hisoblanadi (ixtiyoriy).": "Укажите число сотрудников в каждом отделе — процент будет рассчитан (необязательно).",
  "Qatnashdi": "Участвовало", "Hali bo'limlar yo'q": "Отделов пока нет", "Saqlandi ✓": "Сохранено ✓", "Saqlash": "Сохранить",
  "Test parametrlari": "Параметры теста", "Savollar soni": "Количество вопросов", "20 ta": "20 шт.", "Davomiyligi": "Длительность",
  "20 daqiqa": "20 минут", "Urinishlar": "Попытки", "1 ta (F.I.Sh. + bo'lim)": "1 (Ф.И.О. + отдел)",
  "O'zgartirish: backend": "Изменение: backend", "dagi": "—", "va": "и",
  "Reyting qoidasi": "Правило рейтинга", "To'g'ri javoblar soni ko'p bo'lgan yuqorida": "Выше тот, у кого больше правильных ответов",
  "Teng bo'lsa, vaqti kam sarflagan yuqorida": "При равенстве выше тот, кто затратил меньше времени", "Yana teng bo'lsa, foizi yuqori": "При равенстве — выше процент",
  "Ma'lumotlar": "Данные", "Login/parol o'zgartirish: backend": "Смена логина/пароля: backend", "muhit o'zgaruvchilari orqali": "через переменные окружения",
  // Savollar / test logikasi
  "Savollar": "Вопросы",
  "Savollar bazasi": "База вопросов",
  "Savol qo'shish": "Добавить вопрос",
  "Import (CSV)": "Импорт (CSV)",
  "Shablon": "Шаблон",
  "Jami savollar": "Всего вопросов",
  "Faol savollar": "Активные вопросы",
  "Oson": "Лёгкий",
  "O'rta": "Средний",
  "Qiyin": "Сложный",
  "Qiyinlik": "Сложность",
  "Faol": "Активен",
  "Nofaol": "Неактивен",
  "Barchasi": "Все",
  "Faollik": "Активность",
  "Savol": "Вопрос",
  "Javob": "Ответ",
  "Ishlatilgan": "Использован",
  "Savol qidirish...": "Поиск вопроса...",
  "Tanlangan": "Выбрано",
  "Faollashtirish": "Активировать",
  "Nofaol qilish": "Деактивировать",
  "Bekor qilish": "Отмена",
  "Savollar topilmadi": "Вопросы не найдены",
  "Savolni tahrirlash": "Редактирование вопроса",
  "Yangi savol": "Новый вопрос",
  "Savol matni": "Текст вопроса",
  "Variantlar (to'g'ri javobni belgilang)": "Варианты (отметьте правильный ответ)",
  "Faol (testga tushadi)": "Активен (попадает в тест)",
  "Savol o'chirilsinmi? (Testlarda ishlatilgan bo'lsa, arxivlanadi)": "Удалить вопрос? (Если он уже использовался в тестах, будет архивирован)",
  "Savol arxivlandi (nofaol qilindi)": "Вопрос архивирован (деактивирован)",
  "Savol o'chirildi": "Вопрос удалён",
  "Savollarni import qilish": "Импорт вопросов",
  "CSV faylni tanlang yoki matnni shu yerga qo'ying": "Выберите CSV-файл или вставьте текст сюда",
  "Ustunlar: savol, A, B, C, D, to'g'ri javob (A-D), qiyinlik (oson/o'rta/qiyin)": "Столбцы: вопрос, A, B, C, D, правильный ответ (A-D), сложность (легко/средне/сложно)",
  "{n} ta savol topildi": "Найдено вопросов: {n}",
  "Import qilish": "Импортировать",
  "Qo'shildi": "Добавлено",
  "Takroriy (o'tkazib yuborildi)": "Дубликаты (пропущены)",
  "Xatolar": "Ошибки",
  "{row}-qator": "Строка {row}",
  "Yopish": "Закрыть",
  "Savol matni kamida 3 belgidan iborat bo'lsin.": "Текст вопроса должен содержать минимум 3 символа.",
  "To'g'ri javob A, B, C yoki D bo'lishi kerak.": "Правильный ответ должен быть A, B, C или D.",
  "Qiyinlik darajasi noto'g'ri.": "Неверный уровень сложности.",
  "Savollar ro'yxati bo'sh.": "Список вопросов пуст.",
  "Bir vaqtda 500 tagacha savol import qilish mumkin.": "За один раз можно импортировать до 500 вопросов.",
  "Variant juda uzun (500 belgigacha).": "Вариант слишком длинный (до 500 символов).",
  "Bazada yetarli savol yo'q. Administratorga murojaat qiling.": "В базе недостаточно вопросов. Обратитесь к администратору.",
  "Test logikasi": "Логика теста",
  "Test boshlanganda har bir xodimga savollar shu qoidalar bo'yicha taqsimlanadi. Savollar aralash tartibda beriladi.": "При старте теста вопросы распределяются каждому сотруднику по этим правилам. Вопросы выдаются вперемешку.",
  "Qiyinlik bo'yicha": "По сложности",
  "To'liq tasodifiy": "Полностью случайно",
  "Har bir xodimga qiyinlik oralig'i bo'yicha aralash savollar tushadi": "Каждому сотруднику выпадают вопросы вперемешку по заданным диапазонам сложности",
  "Barcha faol savollardan tasodifiy tanlanadi (qiyinlik hisobga olinmaydi)": "Случайный выбор из всех активных вопросов (сложность не учитывается)",
  "Davomiyligi (daqiqa)": "Длительность (минуты)",
  "Tayyor variantlar": "Готовые варианты",
  "Teng (yarmi qiyin)": "Поровну (половина сложных)",
  "75% qiyin": "75% сложных",
  "Aralash (50–75% qiyin)": "Смешанно (50–75% сложных)",
  "Faqat qiyin": "Только сложные",
  "dan": "от",
  "gacha": "до",
  "Oson savollar avtomatik: qolgan joy oson savollar bilan to'ldiriladi.": "Лёгкие вопросы — автоматически: оставшиеся места заполняются лёгкими вопросами.",
  "Har bir xodimga: {h} qiyin · {m} o'rta · {e} oson": "Каждому сотруднику: {h} сложных · {m} средних · {e} лёгких",
  "Har bir xodim uchun qiyin savollar soni shu oraliqdan tasodifiy tanlanadi (masalan, biriga 10 qiyin + 10 oson, boshqasiga 15 qiyin + 5 oson).": "Количество сложных вопросов для каждого сотрудника выбирается случайно из этого диапазона (например, одному 10 сложных + 10 лёгких, другому 15 сложных + 5 лёгких).",
  "{level} savollar yetarli emas: bor {have}, kerak {need}": "Недостаточно вопросов уровня «{level}»: есть {have}, нужно {need}",
  "Yetishmasa, boshqa qiyinlikdan to'ldiriladi.": "При нехватке добираются из других уровней сложности.",
  "Qiymatlar son bo'lishi kerak.": "Значения должны быть числами.",
  "Rejim noto'g'ri.": "Неверный режим.",
  "Savollar soni 1 dan 200 gacha bo'lishi kerak.": "Количество вопросов должно быть от 1 до 200.",
  "Davomiylik 1 dan 300 daqiqagacha bo'lishi kerak.": "Длительность должна быть от 1 до 300 минут.",
  "Qiyinlik oralig'i noto'g'ri (min ≤ max ≤ savollar soni).": "Неверный диапазон сложности (мин ≤ макс ≤ число вопросов).",
  "Minimal qiyin va o'rta savollar yig'indisi savollar sonidan oshib ketdi.": "Сумма минимумов сложных и средних вопросов превышает общее число вопросов.",
  "Yuklab olish": "Скачать",
  "Xodim shunday ko'radi": "Так видит сотрудник",
  "To'g'ri javob": "Правильный ответ",
  "Media (rasm, GIF yoki video)": "Медиа (изображение, GIF или видео)",
  "Media yo'q": "Без медиа",
  "Rasm / GIF": "Изображение / GIF",
  "YouTube video": "YouTube-видео",
  "Rasm yuklash": "Загрузить изображение",
  "PNG, JPG, GIF, WEBP — 5 MB gacha": "PNG, JPG, GIF, WEBP — до 5 МБ",
  "yoki havolani kiriting (https://...)": "или введите ссылку (https://...)",
  "YouTube havolasi noto'g'ri": "Неверная ссылка YouTube",
  "Savollar tarkibi": "Состав вопросов",
  "Rasm/video bilan": "С изображением/видео",
  "Media bilan": "С медиа",
  "Hammasini tanlash": "Выбрать все",
  "Ko'rib chiqish": "Просмотр",
  "Ustunlar: savol, A, B, C, D, to'g'ri javob (A-D), qiyinlik (oson/o'rta/qiyin), media havolasi (ixtiyoriy: rasm/GIF yoki YouTube)": "Столбцы: вопрос, A, B, C, D, правильный ответ (A-D), сложность (легко/средне/сложно), ссылка на медиа (необязательно: изображение/GIF или YouTube)",
  "Faqat PNG, JPG, GIF yoki WEBP rasm yuklash mumkin.": "Можно загружать только изображения PNG, JPG, GIF или WEBP.",
  "Fayl tanlanmagan.": "Файл не выбран.",
  "Fayl tarkibi rasmga mos kelmaydi.": "Содержимое файла не соответствует изображению.",
  "Fayl hajmi 5 MB dan oshmasligi kerak.": "Размер файла не должен превышать 5 МБ.",
  "Media havolasi noto'g'ri (rasm/GIF yoki YouTube havolasi bo'lishi kerak).": "Неверная ссылка на медиа (должна быть ссылка на изображение/GIF или YouTube).",
  "Media havolasi juda uzun.": "Ссылка на медиа слишком длинная.",
  "Ish pochtasi domeni (ixtiyoriy)": "Домен рабочей почты (необязательно)",
  "Bo'sh qoldirsangiz, istalgan pochta qabul qilinadi. Kiritsangiz, faqat @domen ish pochtalari kirishi mumkin.": "Если оставить пустым, принимается любая почта. Если указать — войти смогут только рабочие адреса @домена.",
  "Pochta domeni noto'g'ri (masalan: kompaniya.uz).": "Неверный домен почты (например: kompaniya.uz).",
  // Tafsilot oynasi
  "Boshlangan": "Начат", "Yuborilgan": "Отправлен", "tanlangan": "выбрано", "Javob berilmagan": "Ответ не дан",
  "Chempion": "Чемпион",
"1-o'rin": "1-е место",
"2-o'rin": "2-е место",
"3-o'rin": "3-е место",
"aniqlik": "точность",
"Ko'rish": "Просмотр",
"Foydalanuvchilar": "Пользователи",
"O'rtacha aniqlik": "Средняя точность",
"Eng yuqori ball": "Лучший результат",
"Foydalanuvchi o'chirildi": "Пользователь удалён",
"Tanlanganlarni o'chirish": "Удалить выбранных",
"Tanlangan xodim hisoblari o'chiriladi.": "Выбранные аккаунты сотрудников будут удалены.",
"Hammasini tozalash": "Удалить всех",
"Barcha foydalanuvchilarni tozalash": "Удаление всех пользователей",
"Bazadagi barcha xodim hisoblari o'chiriladi:": "Будут удалены все аккаунты сотрудников из базы:",
"Savollar va sozlamalar saqlanadi.": "Вопросы и настройки сохранятся.",
"Test natijalarini ham o'chirish": "Также удалить результаты тестов",
"Belgilanmasa, natijalar reyting va hisobotlarda qoladi, xodim esa qayta ro'yxatdan o'tib testni qaytadan topshirishi mumkin.": "Если не отмечено, результаты останутся в рейтинге и отчётах, а сотрудник сможет зарегистрироваться заново и пройти тест.",
"Tasdiqlash uchun": "Для подтверждения",
"deb yozing": "введите",
"O'chirish": "Удалить",
"O'chirildi": "Удалено",

"Topshirgan": "Завершил",


"Quizni yakunlagan xodimlar": "Сотрудники, завершившие тест",
"Umumiy o'rtacha natija": "Общий средний результат",
"Eng ko'p to'g'ri javob": "Максимум правильных ответов",
"Quiz uchun o'rtacha vaqt": "Среднее время прохождения теста",
"Eng yuqori natija ko'rsatgan xodimlar": "Сотрудники с лучшими результатами",
"Reyting jadvali": "Таблица рейтинга",
"Eng yaxshi ishtirokchilar": "Лучшие участники",
"Eng yuqori natijaga erishgan xodimlar": "Сотрудники с наивысшими результатами",
"Top 3 xodimlar": "Топ-3 сотрудника",
"Barcha reytinglar": "Общий рейтинг",
"Barcha ishtirokchilar natijalari": "Результаты всех участников",
"Xodimni qidirish...": "Поиск сотрудника...",

"Aniqlik": "Точность",
"Ball": "Баллы",

"Natijani ko'rish": "Посмотреть результат",
"Natija topilmadi": "Результаты не найдены",
"Qidiruv yoki filtrni o'zgartirib ko'ring": "Измените поиск или фильтр",
"Ko'rsatilmoqda": "Показано",
"ta xodim": "сотрудников",
"Reyting tartibi izohi": "Сортировка: больше правильных ответов → меньше времени → выше процент",

}

export function t(text: string, vars?: Record<string, string | number>): string {
  let s = current === "ru" ? RU[text] ?? text : text
  if (vars) for (const k in vars) s = s.split(`{${k}}`).join(String(vars[k]))
  return s
}

const MONTHS = {
  uz: ["yanvar", "fevral", "mart", "aprel", "may", "iyun", "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr"],
  ru: ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"],
}
const WEEKDAYS = {
  uz: ["yakshanba", "dushanba", "seshanba", "chorshanba", "payshanba", "juma", "shanba"],
  ru: ["воскресенье", "понедельник", "вторник", "среда", "четверг", "пятница", "суббота"],
}
const WEEKDAYS_SHORT = { uz: ["Ya", "Du", "Se", "Ch", "Pa", "Ju", "Sh"], ru: ["Вс", "Пн", "Вт", "Ср", "Чт", "Пт", "Сб"] }

export const weekdayShort = (i: number) => WEEKDAYS_SHORT[current][i]
export const fmtLongDate = (d: Date) =>
  current === "ru"
    ? `${WEEKDAYS.ru[d.getDay()]}, ${d.getDate()} ${MONTHS.ru[d.getMonth()]} ${d.getFullYear()} г.`
    : `${d.getDate()}-${MONTHS.uz[d.getMonth()]}, ${WEEKDAYS.uz[d.getDay()]}, ${d.getFullYear()}-yil`

const Ctx = createContext<{ lang: Lang; setLang: (l: Lang) => void }>({ lang: "uz", setLang: () => {} })

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, set] = useState<Lang>(current)
  const setLang = (l: Lang) => {
    current = l
    try { localStorage.setItem(KEY, l) } catch { /* ignore */ }
    document.documentElement.lang = l
    set(l)
  }
  return <Ctx.Provider value={{ lang, setLang }}>{children}</Ctx.Provider>
}

export const useI18n = () => ({ ...useContext(Ctx), t })