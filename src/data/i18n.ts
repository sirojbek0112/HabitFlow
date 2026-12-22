import type { HabitCategory, HabitColor, Language } from '../types/habit';

export const MONTH_NAMES: Record<Language, string[]> = {
  uz: [
    'Yanvar',
    'Fevral',
    'Mart',
    'Aprel',
    'May',
    'Iyun',
    'Iyul',
    'Avgust',
    'Sentabr',
    'Oktabr',
    'Noyabr',
    'Dekabr',
  ],
  ru: [
    'Январь',
    'Февраль',
    'Март',
    'Апрель',
    'Май',
    'Июнь',
    'Июль',
    'Август',
    'Сентябрь',
    'Октябрь',
    'Ноябрь',
    'Декабрь',
  ],
  en: [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ],
};

export const MONTH_SHORT: Record<Language, string[]> = {
  uz: ['Yan', 'Fev', 'Mar', 'Apr', 'May', 'Iyn', 'Iyl', 'Avg', 'Sen', 'Okt', 'Noy', 'Dek'],
  ru: ['Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн', 'Июл', 'Авг', 'Сен', 'Окт', 'Ноя', 'Дек'],
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
};

export const WEEKDAYS_SHORT: Record<Language, string[]> = {
  uz: ['Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh', 'Ya'],
  ru: ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'],
  en: ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'],
};

export const WEEKDAYS_FULL: Record<Language, string[]> = {
  uz: ['Dushanba', 'Seshanba', 'Chorshanba', 'Payshanba', 'Juma', 'Shanba', 'Yakshanba'],
  ru: ['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота', 'Воскресенье'],
  en: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
};

export const CATEGORY_LABELS: Record<Language, Record<HabitCategory, string>> = {
  uz: {
    health: 'Salomatlik',
    sport: 'Sport',
    education: "Ta'lim",
    mind: 'Ruhiyat',
    nutrition: 'Ovqatlanish',
    productivity: 'Mahsuldorlik',
    finance: 'Moliya',
    other: 'Boshqa',
  },
  ru: {
    health: 'Здоровье',
    sport: 'Спорт',
    education: 'Обучение',
    mind: 'Осознанность',
    nutrition: 'Питание',
    productivity: 'Продуктивность',
    finance: 'Финансы',
    other: 'Другое',
  },
  en: {
    health: 'Health',
    sport: 'Sport',
    education: 'Learning',
    mind: 'Mindfulness',
    nutrition: 'Nutrition',
    productivity: 'Productivity',
    finance: 'Finance',
    other: 'Other',
  },
};

export const COLOR_LABELS: Record<Language, Record<HabitColor, string>> = {
  uz: {
    violet: 'Binafsha',
    indigo: 'Indigo',
    blue: "Ko'k",
    emerald: 'Yashil',
    teal: 'Moviy-yashil',
    rose: 'Pushti-qizil',
    amber: 'Sariq',
    orange: "To'q sariq",
  },
  ru: {
    violet: 'Фиолетовый',
    indigo: 'Индиго',
    blue: 'Синий',
    emerald: 'Зелёный',
    teal: 'Бирюзовый',
    rose: 'Розовый',
    amber: 'Янтарный',
    orange: 'Оранжевый',
  },
  en: {
    violet: 'Violet',
    indigo: 'Indigo',
    blue: 'Blue',
    emerald: 'Emerald',
    teal: 'Teal',
    rose: 'Rose',
    amber: 'Amber',
    orange: 'Orange',
  },
};

export interface UiStrings {
  brandTagline: string;
  nav: {
    dashboard: string;
    habits: string;
    calendar: string;
    stats: string;
    achievements: string;
    settings: string;
  };
  searchPlaceholder: string;
  premiumCardTitle: string;
  premiumCardDesc: string;
  premiumBtn: string;
  removeSamplesTitle: string;
  removeSamplesDesc: string;
  removeSamplesBtn: string;
  samplesRemovedTitle: string;
  samplesRemovedDesc: string;
  confirmRemoveSamplesTitle: string;
  confirmRemoveSamplesDesc: (count: number) => string;
  yesRemoveSamples: string;
  exportPdf: string;
  weeklyPdf: string;
  monthlyPdf: string;
  pdfExportSuccess: (period: string) => string;
  pdfExportError: string;
  heroGreetingPrefix: string;
  heroSubtitle: string;
  heroCta: string;
  kpi: {
    totalHabits: string;
    completedToday: string;
    longestStreak: string;
    overallProgress: string;
    days: string;
    active: string;
    today: string;
  };
  myHabits: string;
  addHabit: string;
  newHabit: string;
  editHabit: string;
  deleteHabit: string;
  daily: string;
  weeklyDays: (n: number) => string;
  customDays: string;
  calendar: string;
  thisMonthSummary: (days: number, pct: number) => string;
  stats: string;
  week: string;
  month: string;
  year: string;
  achievements: string;
  viewAll: string;
  streakDays: (n: number) => string;
  streakLabel: string;
  motivationTitle: string;
  motivationSubtitle: string;
  motivationBtn: string;
  all: string;
  completed: string;
  missed: string;
  pending: string;
  noHabitsTitle: string;
  noHabitsDesc: string;
  noSearchResults: string;
  cancel: string;
  save: string;
  create: string;
  confirmDeleteTitle: string;
  confirmDeleteDesc: (name: string) => string;
  yesDelete: string;
  achTitles: Record<string, string>;
  achDescs: Record<string, string>;
}

export const UI_STRINGS: Record<Language, UiStrings> = {
  uz: {
    brandTagline: "Yaxshiroq o'zing uchun!",
    nav: {
      dashboard: 'Bosh sahifa',
      habits: 'Mening odatlarim',
      calendar: 'Kalendar',
      stats: 'Statistika',
      achievements: 'Yutuqlar',
      settings: 'Sozlamalar',
    },
    searchPlaceholder: 'Odat qidirish...',
    premiumCardTitle: 'Premium rejim',
    premiumCardDesc: "Ko'proq imkoniyatlar va maxsus dizaynlar!",
    premiumBtn: 'Yuksaltirish',
    removeSamplesTitle: 'Misol odatlar',
    removeSamplesDesc: "Saytdagi barcha namunaviy odatlarni bir bosishda o'chiring. Qaytib yozilmaydi!",
    removeSamplesBtn: "Misollarni o'chirish",
    samplesRemovedTitle: "Misollar o'chirildi",
    samplesRemovedDesc: "Endi faqat o'zingiz kiritgan odatlar saqlanadi.",
    confirmRemoveSamplesTitle: "Barcha misol odatlarni o'chirasizmi?",
    confirmRemoveSamplesDesc: (count) =>
      `Saytdagi ${count} ta namunaviy odat o'chiriladi va qayta kirsangiz ham qaytib yozilmaydi. O'zingiz qo'shgan odatlar saqlanib qoladi.`,
    yesRemoveSamples: "Ha, o'chirish",
    exportPdf: 'PDF hisobot',
    weeklyPdf: 'Haftalik PDF',
    monthlyPdf: 'Oylik PDF',
    pdfExportSuccess: (period) => `${period} PDF hisobot yuklab olindi!`,
    pdfExportError: "PDF hisobot yaratishda xatolik yuz berdi.",
    heroGreetingPrefix: 'Assalomu alaykum',
    heroSubtitle:
      "Yangi kun, yangi imkoniyatlar. Bugun yana o'z odatlaringiz bilan yaqinroq bo'ling!",
    heroCta: "Yangi odat qo'shish",
    kpi: {
      totalHabits: 'Jami odatlar',
      completedToday: 'Bugun bajarilgan',
      longestStreak: 'Eng uzoq ketma-ketlik',
      overallProgress: 'Umumiy progress',
      days: 'kun',
      active: 'faol',
      today: 'bugun',
    },
    myHabits: 'Mening odatlarim',
    addHabit: "Yangi odat",
    newHabit: "Yangi odat qo'shish",
    editHabit: 'Odatni tahrirlash',
    deleteHabit: "O'chirish",
    daily: 'Har kuni',
    weeklyDays: (n) => `Haftada ${n} kun`,
    customDays: 'Belgilangan kunlar',
    calendar: 'Kalendar',
    thisMonthSummary: (days, pct) => `Bu oyda ${days} kun (${pct}%) bajarildi`,
    stats: 'Statistika',
    week: 'Hafta',
    month: 'Oy',
    year: 'Yil',
    achievements: 'Yutuqlar',
    viewAll: 'Barchasi',
    streakDays: (n) => `${n} kun`,
    streakLabel: 'ketma-ket',
    motivationTitle: "Siz o'z maqsadingizga yaqinlashyapsiz!",
    motivationSubtitle: 'Davom eting, siz buni uddalaysiz!',
    motivationBtn: 'Oldinga',
    all: 'Barchasi',
    completed: 'Bajarilgan',
    missed: 'Bajarilmagan',
    pending: 'Kutilmoqda',
    noHabitsTitle: "Hozircha odatlar yo'q",
    noHabitsDesc: "Ilk foydali odatingizni qo'shing va har kunlik o'sishni kuzating.",
    noSearchResults: "Qidiruv bo'yicha hech qanday odat topilmadi.",
    cancel: 'Bekor qilish',
    save: 'Saqlash',
    create: "Qo'shish",
    confirmDeleteTitle: "Odatni o'chirishni tasdiqlaysizmi?",
    confirmDeleteDesc: (name) =>
      `"${name}" odati va uning barcha bajarilish tarixi butunlay o'chiriladi.`,
    yesDelete: "Ha, o'chirish",
    achTitles: {
      first_step: 'Ilk qadam',
      streak_3: 'Boshlang‘ich kuch',
      streak_7: '7 kun ketma-ket',
      streak_14: '14 kun ketma-ket',
      streak_28: '28 kun ketma-ket',
      streak_50: '50 kun ketma-ket',
      collector_5: '5 ta faol odat',
      perfect_day: 'Mukammal kun',
      total_100: '100 ta bajarish',
    },
    achDescs: {
      first_step: 'Birinchi odatingizni bajaring',
      streak_3: 'Ketma-ket 3 kun davom eting',
      streak_7: 'Bir hafta uzluksiz bajaring',
      streak_14: 'Ikki hafta intizom saqlang',
      streak_28: 'To‘rt hafta to‘xtamasdan davom eting',
      streak_50: 'Temir iroda — 50 kunlik seriya',
      collector_5: '5 ta foydali odat shakllantiring',
      perfect_day: 'Bir kunda barcha odatlarni 100% bajaring',
      total_100: 'Jami 100 marta odat bajaring',
    },
  },
  ru: {
    brandTagline: 'Для лучшей версии себя!',
    nav: {
      dashboard: 'Главная',
      habits: 'Мои привычки',
      calendar: 'Календарь',
      stats: 'Статистика',
      achievements: 'Достижения',
      settings: 'Настройки',
    },
    searchPlaceholder: 'Поиск привычки...',
    premiumCardTitle: 'Премиум режим',
    premiumCardDesc: 'Больше возможностей и стильных тем!',
    premiumBtn: 'Улучшить',
    removeSamplesTitle: 'Примеры привычек',
    removeSamplesDesc: 'Удалите все встроенные примеры одним нажатием. Они больше не вернутся!',
    removeSamplesBtn: 'Удалить примеры',
    samplesRemovedTitle: 'Примеры удалены',
    samplesRemovedDesc: 'Теперь сохраняются только ваши собственные привычки.',
    confirmRemoveSamplesTitle: 'Удалить все примеры привычек?',
    confirmRemoveSamplesDesc: (count) =>
      `Будут удалены ${count} встроенных примеров. Они больше не появятся даже после перезагрузки. Ваши привычки сохранятся.`,
    yesRemoveSamples: 'Да, удалить',
    exportPdf: 'PDF отчёт',
    weeklyPdf: 'Неделя PDF',
    monthlyPdf: 'Месяц PDF',
    pdfExportSuccess: (period) => `Отчёт (${period}) сохранён в PDF!`,
    pdfExportError: 'Не удалось создать PDF отчёт.',
    heroGreetingPrefix: 'Здравствуйте',
    heroSubtitle: 'Новый день — новые возможности. Станьте ближе к своим целям уже сегодня!',
    heroCta: 'Добавить привычку',
    kpi: {
      totalHabits: 'Всего привычек',
      completedToday: 'Выполнено сегодня',
      longestStreak: 'Лучшая серия',
      overallProgress: 'Общий прогресс',
      days: 'дней',
      active: 'активных',
      today: 'сегодня',
    },
    myHabits: 'Мои привычки',
    addHabit: 'Новая привычка',
    newHabit: 'Добавить привычку',
    editHabit: 'Редактировать',
    deleteHabit: 'Удалить',
    daily: 'Каждый день',
    weeklyDays: (n) => `${n} дн. в неделю`,
    customDays: 'Выбранные дни',
    calendar: 'Календарь',
    thisMonthSummary: (days, pct) => `В этом месяце ${days} дн. (${pct}%)`,
    stats: 'Статистика',
    week: 'Неделя',
    month: 'Месяц',
    year: 'Год',
    achievements: 'Достижения',
    viewAll: 'Все',
    streakDays: (n) => `${n} дн.`,
    streakLabel: 'подряд',
    motivationTitle: 'Вы близки к своей цели!',
    motivationSubtitle: 'Продолжайте, у вас всё получится!',
    motivationBtn: 'Вперёд',
    all: 'Все',
    completed: 'Выполнено',
    missed: 'Пропущено',
    pending: 'Ожидает',
    noHabitsTitle: 'Пока нет привычек',
    noHabitsDesc: 'Добавьте первую привычку и отслеживайте свой прогресс каждый день.',
    noSearchResults: 'По вашему запросу ничего не найдено.',
    cancel: 'Отмена',
    save: 'Сохранить',
    create: 'Добавить',
    confirmDeleteTitle: 'Удалить привычку?',
    confirmDeleteDesc: (name) => `Привычка "${name}" и вся история выполнения будут удалены.`,
    yesDelete: 'Да, удалить',
    achTitles: {
      first_step: 'Первый шаг',
      streak_3: 'Хороший старт',
      streak_7: '7 дней подряд',
      streak_14: '14 дней подряд',
      streak_28: '28 дней подряд',
      streak_50: '50 дней подряд',
      collector_5: '5 активных привычек',
      perfect_day: 'Идеальный день',
      total_100: '100 выполнений',
    },
    achDescs: {
      first_step: 'Выполните первую привычку',
      streak_3: 'Держите серию 3 дня',
      streak_7: 'Неделя без пропусков',
      streak_14: 'Две недели дисциплины',
      streak_28: 'Четыре недели подряд',
      streak_50: 'Железная воля — 50 дней',
      collector_5: 'Создайте 5 полезных привычек',
      perfect_day: 'Выполните 100% привычек за день',
      total_100: 'Выполните привычки 100 раз',
    },
  },
  en: {
    brandTagline: 'For a better version of you!',
    nav: {
      dashboard: 'Dashboard',
      habits: 'My Habits',
      calendar: 'Calendar',
      stats: 'Statistics',
      achievements: 'Achievements',
      settings: 'Settings',
    },
    searchPlaceholder: 'Search habits...',
    premiumCardTitle: 'Premium mode',
    premiumCardDesc: 'Extra insights and custom color themes!',
    premiumBtn: 'Upgrade',
    removeSamplesTitle: 'Sample habits',
    removeSamplesDesc: 'Remove all built-in example habits permanently with one click.',
    removeSamplesBtn: 'Remove samples',
    samplesRemovedTitle: 'Samples removed',
    samplesRemovedDesc: 'Only your own habits are stored and kept permanently.',
    confirmRemoveSamplesTitle: 'Remove all sample habits?',
    confirmRemoveSamplesDesc: (count) =>
      `This deletes ${count} built-in sample habits permanently. They will not reappear after refresh, and your own habits stay intact.`,
    yesRemoveSamples: 'Yes, remove',
    exportPdf: 'Export PDF',
    weeklyPdf: 'Weekly PDF',
    monthlyPdf: 'Monthly PDF',
    pdfExportSuccess: (period) => `${period} PDF report downloaded!`,
    pdfExportError: 'Failed to generate PDF report.',
    heroGreetingPrefix: 'Welcome back',
    heroSubtitle: 'New day, new opportunities. Move closer to your goals today!',
    heroCta: 'Add new habit',
    kpi: {
      totalHabits: 'Total habits',
      completedToday: 'Done today',
      longestStreak: 'Longest streak',
      overallProgress: 'Overall progress',
      days: 'days',
      active: 'active',
      today: 'today',
    },
    myHabits: 'My Habits',
    addHabit: 'New habit',
    newHabit: 'Add new habit',
    editHabit: 'Edit habit',
    deleteHabit: 'Delete',
    daily: 'Daily',
    weeklyDays: (n) => `${n} days / week`,
    customDays: 'Custom days',
    calendar: 'Calendar',
    thisMonthSummary: (days, pct) => `${days} days (${pct}%) completed this month`,
    stats: 'Statistics',
    week: 'Week',
    month: 'Month',
    year: 'Year',
    achievements: 'Achievements',
    viewAll: 'View all',
    streakDays: (n) => `${n} days`,
    streakLabel: 'streak',
    motivationTitle: "You're getting closer to your goal!",
    motivationSubtitle: 'Keep going, you have got this!',
    motivationBtn: 'Keep going',
    all: 'All',
    completed: 'Completed',
    missed: 'Missed',
    pending: 'Pending',
    noHabitsTitle: 'No habits yet',
    noHabitsDesc: 'Create your first daily habit to begin tracking your progress.',
    noSearchResults: 'No matching habits found.',
    cancel: 'Cancel',
    save: 'Save',
    create: 'Create',
    confirmDeleteTitle: 'Delete this habit?',
    confirmDeleteDesc: (name) => `Habit "${name}" and all its completion history will be removed.`,
    yesDelete: 'Yes, delete',
    achTitles: {
      first_step: 'First step',
      streak_3: 'Early momentum',
      streak_7: '7-day streak',
      streak_14: '14-day streak',
      streak_28: '28-day streak',
      streak_50: '50-day streak',
      collector_5: '5 active habits',
      perfect_day: 'Perfect day',
      total_100: '100 completions',
    },
    achDescs: {
      first_step: 'Complete your first habit',
      streak_3: 'Maintain a 3-day streak',
      streak_7: 'Complete a habit 7 days in a row',
      streak_14: 'Stay consistent for 14 days',
      streak_28: 'Four uninterrupted weeks',
      streak_50: 'Iron discipline — 50 days',
      collector_5: 'Track 5 active habits at once',
      perfect_day: 'Complete 100% of habits in one day',
      total_100: 'Reach 100 total completions',
    },
  },
};
