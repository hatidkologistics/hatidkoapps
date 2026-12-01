import { roundMoney } from "./hatid-rules";

export const BENEFIT_DAILY_GOAL = 100;
export const BENEFIT_RATE = 0.1;

export function calculateBenefitAllocation(
  netEarnings: number,
  allocatedToday: number,
  availableBalance: number,
) {
  const tenPercent = roundMoney(Math.max(0, netEarnings) * BENEFIT_RATE);
  const remainingDailyRoom = Math.max(0, roundMoney(BENEFIT_DAILY_GOAL - allocatedToday));
  const usableCash = Math.max(0, roundMoney(availableBalance));
  return roundMoney(Math.min(tenPercent, remainingDailyRoom, usableCash));
}

export function benefitProgressPercent(allocatedToday: number) {
  return Math.min(100, Math.max(0, (allocatedToday / BENEFIT_DAILY_GOAL) * 100));
}

export function getPayslipCutoffInfo(referenceDate = new Date()) {
  const manilaStr = referenceDate.toLocaleString("en-US", { timeZone: "Asia/Manila" });
  const now = new Date(manilaStr);
  const year = now.getFullYear();
  const month = now.getMonth();
  const day = now.getDate();
  const lastDayOfMonth = new Date(year, month + 1, 0).getDate();

  const is15th = day === 15;
  const isEndOfMonth = day === lastDayOfMonth;
  const isPrintableToday = is15th || isEndOfMonth;

  const monthLabel = now.toLocaleString("en-PH", { month: "long", year: "numeric" });
  const cutoffPeriod =
    day <= 15
      ? `1 to 15 ${monthLabel}`
      : `16 to ${lastDayOfMonth} ${monthLabel}`;

  return {
    day,
    lastDayOfMonth,
    is15th,
    isEndOfMonth,
    isPrintableToday,
    cutoffPeriod,
  };
}
