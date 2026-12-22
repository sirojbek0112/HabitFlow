import { jsPDF } from 'jspdf';
import { CATEGORY_LABELS, MONTH_NAMES, WEEKDAYS_SHORT } from '../data/i18n';
import { HABIT_COLORS } from '../data/seed';
import type { Habit, Language } from '../types/habit';
import {
  formatReadableDate,
  getMonthDateKeys,
  getTodayKey,
  getWeekDateKeys,
  parseDateKey,
} from './date';
import {
  getCurrentStreak,
  getDayCompletionRatio,
  getLongestStreak,
  getOverallLongestStreak,
  isHabitScheduledOnDate,
} from './stats';

export type PdfReportPeriod = 'week' | 'month';

export interface PdfReportOptions {
  habits: Habit[];
  period: PdfReportPeriod;
  userName: string;
  language: Language;
  /** Optional reference YYYY-MM-DD (defaults to today) */
  referenceDateKey?: string;
}

const PAGE_W = 1240;
const PAGE_H = 1754;
const MARGIN = 64;
const CONTENT_W = PAGE_W - MARGIN * 2;
const FONT_FAMILY = "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";

function drawRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function truncateText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let out = text;
  while (out.length > 0 && ctx.measureText(`${out}…`).width > maxWidth) {
    out = out.slice(0, -1);
  }
  return `${out}…`;
}

function createPageCanvas(): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
  const canvas = document.createElement('canvas');
  canvas.width = PAGE_W;
  canvas.height = PAGE_H;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context unavailable');
  }
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, PAGE_W, PAGE_H);
  return { canvas, ctx };
}

function drawFooter(
  ctx: CanvasRenderingContext2D,
  pageNum: number,
  totalPages: number,
  language: Language
) {
  const y = PAGE_H - 42;
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(MARGIN, y - 22);
  ctx.lineTo(PAGE_W - MARGIN, y - 22);
  ctx.stroke();

  ctx.font = `500 18px ${FONT_FAMILY}`;
  ctx.fillStyle = '#64748B';
  ctx.textAlign = 'left';
  const leftLabel =
    language === 'uz'
      ? 'HabitFlow — Foydali odatlar kuzatuvchisi'
      : language === 'ru'
        ? 'HabitFlow — Трекер полезных привычек'
        : 'HabitFlow — Habit Tracker Summary Report';
  ctx.fillText(leftLabel, MARGIN, y + 2);

  ctx.textAlign = 'right';
  ctx.fillText(`${pageNum} / ${totalPages}`, PAGE_W - MARGIN, y + 2);
}

interface PeriodHabitRow {
  habit: Habit;
  done: number;
  expected: number;
  missed: number;
  pct: number;
  currentStreak: number;
  longestStreak: number;
}

function getPeriodLabels(language: Language, period: PdfReportPeriod) {
  if (language === 'ru') {
    return {
      title: period === 'week' ? 'Еженедельный отчёт' : 'Ежемесячный отчёт',
      subtitle: 'Сводка выполнения привычек и прогресса',
      userLabel: 'Пользователь',
      generatedLabel: 'Сформировано',
      periodLabel: 'Период',
      kpiTotal: 'Всего привычек',
      kpiDone: 'Выполнено',
      kpiRate: 'Успешность',
      kpiStreak: 'Лучшая серия',
      daysUnit: 'дн.',
      chartTitle:
        period === 'week' ? 'Выполнение по дням недели' : 'Динамика выполнения за месяц',
      tableTitle: 'Детализация по привычкам',
      colHabit: 'Привычка',
      colCategory: 'Категория',
      colSchedule: 'График',
      colProgress: 'Прогресс',
      colStreak: 'Серия',
      colMissed: 'Пропущено',
      daily: 'Ежедневно',
      weekly: (n: number) => `${n} дн./нед`,
      custom: 'По дням',
      emptyMsg: 'В этом периоде нет добавленных привычек.',
      tipTitle: 'Краткий итог',
      bestHabit: 'Лучшая привычка',
      perfectDays: 'Идеальных дней (100%)',
      totalChecks: 'Всего отметок в периоде',
    };
  }
  if (language === 'en') {
    return {
      title: period === 'week' ? 'Weekly Summary Report' : 'Monthly Summary Report',
      subtitle: 'Habit completion overview and consistency breakdown',
      userLabel: 'User',
      generatedLabel: 'Generated',
      periodLabel: 'Period',
      kpiTotal: 'Total Habits',
      kpiDone: 'Completed',
      kpiRate: 'Completion Rate',
      kpiStreak: 'Longest Streak',
      daysUnit: 'days',
      chartTitle:
        period === 'week' ? 'Daily Completion Breakdown' : 'Monthly Completion Trend',
      tableTitle: 'Habit Breakdown',
      colHabit: 'Habit',
      colCategory: 'Category',
      colSchedule: 'Schedule',
      colProgress: 'Progress',
      colStreak: 'Streak',
      colMissed: 'Missed',
      daily: 'Daily',
      weekly: (n: number) => `${n}x / week`,
      custom: 'Custom',
      emptyMsg: 'No habits recorded for this period yet.',
      tipTitle: 'Quick Summary',
      bestHabit: 'Top habit',
      perfectDays: 'Perfect days (100%)',
      totalChecks: 'Total check-ins',
    };
  }
  return {
    title: period === 'week' ? 'Haftalik statistik hisobot' : 'Oylik statistik hisobot',
    subtitle: 'Foydali odatlar bajarilishi va umumiy progress xulosasi',
    userLabel: 'Foydalanuvchi',
    generatedLabel: 'Yaratilgan sana',
    periodLabel: 'Hisobot davri',
    kpiTotal: 'Jami odatlar',
    kpiDone: 'Bajarilgan',
    kpiRate: 'Bajarilish darajasi',
    kpiStreak: 'Eng uzoq ketma-ketlik',
    daysUnit: 'kun',
    chartTitle:
      period === 'week'
        ? 'Hafta kunlari kesimida bajarilish (%)'
        : 'Oy davomidagi bajarilish dinamikasi (%)',
    tableTitle: "Odatlar bo'yicha batafsil natijalar",
    colHabit: 'Odat nomi',
    colCategory: 'Kategoriya',
    colSchedule: 'Jadval',
    colProgress: 'Progress',
    colStreak: 'Ketma-ketlik',
    colMissed: 'Qoldirilgan',
    daily: 'Har kuni',
    weekly: (n: number) => `Haftada ${n} kun`,
    custom: 'Tanlangan kunlar',
    emptyMsg: "Hozircha hisobot uchun odatlar qo'shilmagan.",
    tipTitle: 'Qisqa xulosa',
    bestHabit: 'Eng barqaror odat',
    perfectDays: 'Mukammal kunlar (100%)',
    totalChecks: 'Davrdagi jami belgilashlar',
  };
}

export async function exportHabitPdfReport(options: PdfReportOptions): Promise<string> {
  const { habits, period, userName, language } = options;
  const refKey = options.referenceDateKey || getTodayKey();
  const todayKey = getTodayKey();
  const refDate = parseDateKey(refKey);

  // Ensure web font is ready before drawing to canvas
  if (document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed with fallback sans font
    }
  }

  const labels = getPeriodLabels(language, period);
  const months = MONTH_NAMES[language];
  const weekShort = WEEKDAYS_SHORT[language];

  const periodKeys =
    period === 'week'
      ? getWeekDateKeys(refKey)
      : getMonthDateKeys(refDate.getFullYear(), refDate.getMonth());

  const activePeriodKeys = periodKeys.filter((k) => k <= todayKey);
  const evalKeys = activePeriodKeys.length > 0 ? activePeriodKeys : periodKeys;

  const periodRangeText =
    period === 'week'
      ? `${formatReadableDate(periodKeys[0], months)} — ${formatReadableDate(
          periodKeys[periodKeys.length - 1],
          months
        )}`
      : `${months[refDate.getMonth()]} ${refDate.getFullYear()}`;

  // Per-habit period stats
  const rows: PeriodHabitRow[] = habits.map((habit) => {
    const done = periodKeys.filter((k) => Boolean(habit.completions[k])).length;
    let expected = 0;
    let missed = 0;

    if (habit.repeatType === 'weekly') {
      const weeks = period === 'week' ? 1 : Math.max(1, evalKeys.length / 7);
      expected = Math.max(1, Math.round(habit.weeklyTarget * weeks));
      missed = Math.max(0, expected - done);
    } else {
      const scheduledPassed = evalKeys.filter((k) => isHabitScheduledOnDate(habit, k));
      const scheduledTotal = periodKeys.filter((k) => isHabitScheduledOnDate(habit, k));
      expected = Math.max(1, scheduledTotal.length);
      missed = scheduledPassed.filter(
        (k) => k < todayKey && k >= habit.createdAt && !habit.completions[k]
      ).length;
    }

    const pct = Math.min(100, Math.round((done / Math.max(1, expected)) * 100));
    return {
      habit,
      done,
      expected,
      missed,
      pct,
      currentStreak: getCurrentStreak(habit, todayKey),
      longestStreak: getLongestStreak(habit),
    };
  });

  const totalDone = rows.reduce((s, r) => s + r.done, 0);
  const totalExpected = rows.reduce((s, r) => s + r.expected, 0);
  const overallPct =
    habits.length === 0 || totalExpected === 0
      ? 0
      : Math.min(100, Math.round((totalDone / totalExpected) * 100));
  const longestOverall = getOverallLongestStreak(habits);
  const perfectDaysCount = evalKeys.filter((k) => {
    const r = getDayCompletionRatio(habits, k);
    return r.total > 0 && r.pct === 100;
  }).length;
  const bestRow =
    rows.length > 0
      ? rows.reduce((best, cur) => (cur.pct > best.pct ? cur : best), rows[0])
      : null;

  // Build chart data points
  const chartPoints =
    period === 'week'
      ? periodKeys.map((k, idx) => {
          const r = getDayCompletionRatio(habits, k);
          return {
            label: `${weekShort[idx]} ${Number(k.slice(8, 10))}`,
            value: k > todayKey ? 0 : r.pct,
            future: k > todayKey,
          };
        })
      : (() => {
          // Group month into weekly chunks for crisp bar/area readability
          const chunks = [
            { label: '1–7', keys: periodKeys.slice(0, 7) },
            { label: '8–14', keys: periodKeys.slice(7, 14) },
            { label: '15–21', keys: periodKeys.slice(14, 21) },
            { label: '22–28', keys: periodKeys.slice(21, 28) },
            { label: `29–${periodKeys.length}`, keys: periodKeys.slice(28) },
          ].filter((c) => c.keys.length > 0);
          return chunks.map((chunk) => {
            const valid = chunk.keys.filter((k) => k <= todayKey);
            if (valid.length === 0 || habits.length === 0) {
              return { label: chunk.label, value: 0, future: valid.length === 0 };
            }
            let d = 0;
            let t = 0;
            for (const k of valid) {
              const r = getDayCompletionRatio(habits, k);
              d += r.done;
              t += r.total;
            }
            return {
              label: chunk.label,
              value: t === 0 ? 0 : Math.round((d / t) * 100),
              future: false,
            };
          });
        })();

  // Paginate habit rows
  const FIRST_PAGE_ROWS = 9;
  const NEXT_PAGE_ROWS = 16;
  const extraPagesRows: PeriodHabitRow[][] = [];
  if (rows.length > FIRST_PAGE_ROWS) {
    let cursor = FIRST_PAGE_ROWS;
    while (cursor < rows.length) {
      extraPagesRows.push(rows.slice(cursor, cursor + NEXT_PAGE_ROWS));
      cursor += NEXT_PAGE_ROWS;
    }
  }
  const totalPages = 1 + extraPagesRows.length;

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  // ---- PAGE 1 ----
  const { canvas: c1, ctx } = createPageCanvas();

  // Header Banner
  const headerH = 228;
  drawRoundRect(ctx, MARGIN, 52, CONTENT_W, headerH, 28);
  const grad = ctx.createLinearGradient(MARGIN, 52, MARGIN + CONTENT_W, 52 + headerH);
  grad.addColorStop(0, '#5B3DF5');
  grad.addColorStop(0.55, '#6353F8');
  grad.addColorStop(1, '#4A78F5');
  ctx.fillStyle = grad;
  ctx.fill();

  // Soft decorative circles inside header
  ctx.save();
  drawRoundRect(ctx, MARGIN, 52, CONTENT_W, headerH, 28);
  ctx.clip();
  ctx.fillStyle = 'rgba(255,255,255,0.09)';
  ctx.beginPath();
  ctx.arc(PAGE_W - 140, 88, 130, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(PAGE_W - 290, 260, 95, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Brand emblem box
  drawRoundRect(ctx, MARGIN + 36, 90, 56, 56, 16);
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.fill();
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(MARGIN + 52, 119);
  ctx.lineTo(MARGIN + 61, 128);
  ctx.lineTo(MARGIN + 77, 110);
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `700 26px ${FONT_FAMILY}`;
  ctx.fillText('HabitFlow', MARGIN + 106, 116);
  ctx.font = `500 17px ${FONT_FAMILY}`;
  ctx.fillStyle = 'rgba(224,231,255,0.92)';
  ctx.fillText(labels.subtitle, MARGIN + 106, 141);

  ctx.font = `800 38px ${FONT_FAMILY}`;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(labels.title, MARGIN + 36, 204);

  // Meta row inside banner
  ctx.font = `600 18px ${FONT_FAMILY}`;
  ctx.fillStyle = 'rgba(238,242,255,0.95)';
  ctx.fillText(`${labels.periodLabel}: ${periodRangeText}`, MARGIN + 36, 244);

  ctx.textAlign = 'right';
  ctx.font = `600 18px ${FONT_FAMILY}`;
  ctx.fillText(`${labels.userLabel}: ${userName}`, PAGE_W - MARGIN - 36, 214);
  ctx.font = `500 16px ${FONT_FAMILY}`;
  ctx.fillStyle = 'rgba(224,231,255,0.88)';
  ctx.fillText(
    `${labels.generatedLabel}: ${formatReadableDate(todayKey, months)}`,
    PAGE_W - MARGIN - 36,
    244
  );

  // KPI Cards Row
  let cursorY = 52 + headerH + 34;
  const kpiGap = 20;
  const kpiW = (CONTENT_W - kpiGap * 3) / 4;
  const kpiH = 122;

  const kpis = [
    { label: labels.kpiTotal, value: `${habits.length}`, accent: '#6D4CFF', bg: '#F5F3FF' },
    {
      label: labels.kpiDone,
      value: `${totalDone} / ${totalExpected}`,
      accent: '#10B981',
      bg: '#ECFDF5',
    },
    { label: labels.kpiRate, value: `${overallPct}%`, accent: '#3B82F6', bg: '#EFF6FF' },
    {
      label: labels.kpiStreak,
      value: `${longestOverall} ${labels.daysUnit}`,
      accent: '#F59E0B',
      bg: '#FFFBEB',
    },
  ];

  kpis.forEach((k, i) => {
    const x = MARGIN + i * (kpiW + kpiGap);
    drawRoundRect(ctx, x, cursorY, kpiW, kpiH, 22);
    ctx.fillStyle = k.bg;
    ctx.fill();
    ctx.strokeStyle = 'rgba(15,23,42,0.06)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Accent bar on top (subtle rounded pill)
    drawRoundRect(ctx, x + 22, cursorY + 20, 36, 7, 4);
    ctx.fillStyle = k.accent;
    ctx.fill();

    ctx.textAlign = 'left';
    ctx.font = `600 17px ${FONT_FAMILY}`;
    ctx.fillStyle = '#475569';
    ctx.fillText(truncateText(ctx, k.label, kpiW - 44), x + 22, cursorY + 56);

    ctx.font = `800 32px ${FONT_FAMILY}`;
    ctx.fillStyle = '#0F172A';
    ctx.fillText(truncateText(ctx, k.value, kpiW - 44), x + 22, cursorY + 98);
  });

  // Chart Box
  cursorY += kpiH + 34;
  const chartBoxH = 290;
  drawRoundRect(ctx, MARGIN, cursorY, CONTENT_W, chartBoxH, 24);
  ctx.fillStyle = '#F8FAFF';
  ctx.fill();
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.font = `700 22px ${FONT_FAMILY}`;
  ctx.fillStyle = '#1E1B4B';
  ctx.fillText(labels.chartTitle, MARGIN + 30, cursorY + 44);

  const plotX = MARGIN + 72;
  const plotY = cursorY + 74;
  const plotW = CONTENT_W - 110;
  const plotH = 160;

  // Horizontal gridlines
  [0, 50, 100].forEach((tick) => {
    const gy = plotY + plotH - (tick / 100) * plotH;
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 1.2;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(plotX, gy);
    ctx.lineTo(plotX + plotW, gy);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.textAlign = 'right';
    ctx.font = `600 15px ${FONT_FAMILY}`;
    ctx.fillStyle = '#64748B';
    ctx.fillText(`${tick}%`, plotX - 14, gy + 5);
  });

  // Bars
  const slotW = plotW / Math.max(1, chartPoints.length);
  const barW = Math.min(72, slotW * 0.56);

  chartPoints.forEach((pt, idx) => {
    const cx = plotX + slotW * idx + slotW / 2;
    const bx = cx - barW / 2;

    // Background track
    drawRoundRect(ctx, bx, plotY, barW, plotH, 12);
    ctx.fillStyle = '#E0E7FF';
    ctx.fill();

    if (!pt.future && pt.value > 0) {
      const fillH = Math.max(10, (pt.value / 100) * plotH);
      const fy = plotY + plotH - fillH;
      drawRoundRect(ctx, bx, fy, barW, fillH, 12);
      const bGrad = ctx.createLinearGradient(0, fy, 0, plotY + plotH);
      if (pt.value === 100) {
        bGrad.addColorStop(0, '#10B981');
        bGrad.addColorStop(1, '#059669');
      } else {
        bGrad.addColorStop(0, '#7C3AED');
        bGrad.addColorStop(1, '#4F46E5');
      }
      ctx.fillStyle = bGrad;
      ctx.fill();
    }

    // Percentage above bar
    ctx.textAlign = 'center';
    ctx.font = `700 15px ${FONT_FAMILY}`;
    ctx.fillStyle = pt.future ? '#94A3B8' : '#1E293B';
    const topLabel = pt.future ? '—' : `${pt.value}%`;
    const labelY = Math.max(plotY - 8, plotY + plotH - (pt.value / 100) * plotH - 8);
    ctx.fillText(topLabel, cx, pt.value >= 86 ? plotY - 8 : labelY);

    // X-axis label
    ctx.font = `600 15px ${FONT_FAMILY}`;
    ctx.fillStyle = '#475569';
    ctx.fillText(pt.label, cx, plotY + plotH + 28);
  });

  // Summary highlights strip
  cursorY += chartBoxH + 24;
  const stripH = 88;
  drawRoundRect(ctx, MARGIN, cursorY, CONTENT_W, stripH, 20);
  ctx.fillStyle = '#EEF2FF';
  ctx.fill();

  const colW3 = CONTENT_W / 3;
  const stripItems = [
    {
      k: labels.bestHabit,
      v: bestRow ? `${bestRow.habit.name} (${bestRow.pct}%)` : '—',
    },
    {
      k: labels.perfectDays,
      v: `${perfectDaysCount} / ${evalKeys.length}`,
    },
    {
      k: labels.totalChecks,
      v: `${totalDone}`,
    },
  ];
  stripItems.forEach((it, idx) => {
    const sx = MARGIN + idx * colW3 + 26;
    ctx.textAlign = 'left';
    ctx.font = `600 15px ${FONT_FAMILY}`;
    ctx.fillStyle = '#4F46E5';
    ctx.fillText(it.k, sx, cursorY + 34);
    ctx.font = `700 21px ${FONT_FAMILY}`;
    ctx.fillStyle = '#1E1B4B';
    ctx.fillText(truncateText(ctx, it.v, colW3 - 48), sx, cursorY + 64);
  });

  // Table Section
  cursorY += stripH + 34;
  ctx.textAlign = 'left';
  ctx.font = `700 22px ${FONT_FAMILY}`;
  ctx.fillStyle = '#1E1B4B';
  ctx.fillText(labels.tableTitle, MARGIN, cursorY + 6);
  cursorY += 26;

  const drawTableHeader = (targetCtx: CanvasRenderingContext2D, y: number) => {
    drawRoundRect(targetCtx, MARGIN, y, CONTENT_W, 48, 12);
    targetCtx.fillStyle = '#181433';
    targetCtx.fill();

    targetCtx.font = `700 16px ${FONT_FAMILY}`;
    targetCtx.fillStyle = '#FFFFFF';
    targetCtx.textAlign = 'left';
    targetCtx.fillText(labels.colHabit, MARGIN + 22, y + 30);
    targetCtx.fillText(labels.colCategory, MARGIN + 350, y + 30);
    targetCtx.fillText(labels.colSchedule, MARGIN + 520, y + 30);
    targetCtx.fillText(labels.colProgress, MARGIN + 695, y + 30);
    targetCtx.textAlign = 'center';
    targetCtx.fillText(labels.colStreak, MARGIN + 945, y + 30);
    targetCtx.fillText(labels.colMissed, MARGIN + 1055, y + 30);
    return y + 54;
  };

  const drawHabitRow = (
    targetCtx: CanvasRenderingContext2D,
    row: PeriodHabitRow,
    idx: number,
    y: number
  ) => {
    const rowH = 62;
    drawRoundRect(targetCtx, MARGIN, y, CONTENT_W, rowH, 12);
    targetCtx.fillStyle = idx % 2 === 0 ? '#F8FAFC' : '#FFFFFF';
    targetCtx.fill();
    targetCtx.strokeStyle = '#E2E8F0';
    targetCtx.lineWidth = 1;
    targetCtx.stroke();

    // Color dot
    const dotHex = HABIT_COLORS[row.habit.color]?.hex || '#6D4CFF';
    targetCtx.beginPath();
    targetCtx.arc(MARGIN + 28, y + rowH / 2, 9, 0, Math.PI * 2);
    targetCtx.fillStyle = dotHex;
    targetCtx.fill();

    // Name
    targetCtx.textAlign = 'left';
    targetCtx.font = `700 17px ${FONT_FAMILY}`;
    targetCtx.fillStyle = '#0F172A';
    targetCtx.fillText(truncateText(targetCtx, row.habit.name, 285), MARGIN + 48, y + 29);

    if (row.habit.description) {
      targetCtx.font = `500 13.5px ${FONT_FAMILY}`;
      targetCtx.fillStyle = '#64748B';
      targetCtx.fillText(truncateText(targetCtx, row.habit.description, 285), MARGIN + 48, y + 48);
    }

    // Category
    targetCtx.font = `600 15.5px ${FONT_FAMILY}`;
    targetCtx.fillStyle = '#334155';
    targetCtx.fillText(
      truncateText(targetCtx, CATEGORY_LABELS[language][row.habit.category], 150),
      MARGIN + 350,
      y + 37
    );

    // Schedule
    const sched =
      row.habit.repeatType === 'daily'
        ? labels.daily
        : row.habit.repeatType === 'weekly'
          ? labels.weekly(row.habit.weeklyTarget)
          : labels.custom;
    targetCtx.font = `500 15px ${FONT_FAMILY}`;
    targetCtx.fillStyle = '#475569';
    targetCtx.fillText(truncateText(targetCtx, sched, 155), MARGIN + 520, y + 37);

    // Inline progress bar + text
    const barX = MARGIN + 695;
    const barY = y + 32;
    const barTotalW = 112;
    drawRoundRect(targetCtx, barX, barY, barTotalW, 11, 6);
    targetCtx.fillStyle = '#E0E7FF';
    targetCtx.fill();
    if (row.pct > 0) {
      drawRoundRect(targetCtx, barX, barY, Math.max(10, (row.pct / 100) * barTotalW), 11, 6);
      targetCtx.fillStyle = row.pct >= 80 ? '#10B981' : dotHex;
      targetCtx.fill();
    }

    targetCtx.font = `700 14.5px ${FONT_FAMILY}`;
    targetCtx.fillStyle = '#0F172A';
    targetCtx.fillText(`${row.done}/${row.expected} (${row.pct}%)`, barX, y + 23);

    // Streak
    targetCtx.textAlign = 'center';
    targetCtx.font = `700 16px ${FONT_FAMILY}`;
    targetCtx.fillStyle = '#D97706';
    targetCtx.fillText(`${row.currentStreak} ${labels.daysUnit}`, MARGIN + 945, y + 37);

    // Missed
    targetCtx.fillStyle = row.missed > 0 ? '#E11D48' : '#10B981';
    targetCtx.fillText(`${row.missed}`, MARGIN + 1055, y + 37);

    return y + rowH + 6;
  };

  cursorY = drawTableHeader(ctx, cursorY);

  if (rows.length === 0) {
    drawRoundRect(ctx, MARGIN, cursorY + 12, CONTENT_W, 120, 18);
    ctx.fillStyle = '#F8FAFC';
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.font = `600 20px ${FONT_FAMILY}`;
    ctx.fillStyle = '#64748B';
    ctx.fillText(labels.emptyMsg, PAGE_W / 2, cursorY + 80);
  } else {
    rows.slice(0, FIRST_PAGE_ROWS).forEach((row, idx) => {
      cursorY = drawHabitRow(ctx, row, idx, cursorY);
    });
  }

  drawFooter(ctx, 1, totalPages, language);
  pdf.addImage(c1.toDataURL('image/png'), 'PNG', 0, 0, 210, 297, undefined, 'FAST');

  // ---- EXTRA PAGES (if > 9 habits) ----
  extraPagesRows.forEach((chunk, pIdx) => {
    pdf.addPage();
    const { canvas: cp, ctx: pctx } = createPageCanvas();
    pctx.textAlign = 'left';
    pctx.font = `700 24px ${FONT_FAMILY}`;
    pctx.fillStyle = '#1E1B4B';
    pctx.fillText(`${labels.title} — ${labels.tableTitle}`, MARGIN, 86);

    let py = drawTableHeader(pctx, 114);
    chunk.forEach((row, idx) => {
      py = drawHabitRow(pctx, row, idx, py);
    });

    drawFooter(pctx, pIdx + 2, totalPages, language);
    pdf.addImage(cp.toDataURL('image/png'), 'PNG', 0, 0, 210, 297, undefined, 'FAST');
  });

  const periodSlug =
    period === 'week'
      ? `haftalik-${periodKeys[0]}`
      : `oylik-${refDate.getFullYear()}-${String(refDate.getMonth() + 1).padStart(2, '0')}`;
  const fileName = `habitflow-${periodSlug}.pdf`;
  pdf.save(fileName);
  return fileName;
}
