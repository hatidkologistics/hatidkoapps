export const defaultSettings = {
  creditLoanEnabled: false,
  passengerRideEnabled: false,
  holidayModeEnabled: false,
  holidayBonus: 3,
  minCodBalance: 50,
  maxActiveDeliveries: 3,
  loanInterest: 10,
  shortTermDays: 15,
  longTermDays: 45,
  minimumWithdrawal: 100,
  adReward: 0.25,
};

export const vehicles = [
  "Bicycle",
  "E-Bike",
  "Motorcycle",
  "Private Car",
  "Van/Truck",
] as const;

export type Vehicle = (typeof vehicles)[number];

export interface OnboardingTier {
  bondFee: number;
  creditBonus: number;
  bonusDays: 7;
  withdrawable: false;
  transferable: false;
}

// Finalized onboarding tiers (7-day biyahe-only bonus credit; non-withdrawable & non-transferable)
export const vehicleOnboardingTiers: Record<Vehicle, OnboardingTier> = {
  Bicycle: {
    bondFee: 500,
    creditBonus: 2500,
    bonusDays: 7,
    withdrawable: false,
    transferable: false,
  },
  "E-Bike": {
    bondFee: 500,
    creditBonus: 2500,
    bonusDays: 7,
    withdrawable: false,
    transferable: false,
  },
  Motorcycle: {
    bondFee: 750,
    creditBonus: 5000,
    bonusDays: 7,
    withdrawable: false,
    transferable: false,
  },
  "Private Car": {
    bondFee: 1500,
    creditBonus: 7000,
    bonusDays: 7,
    withdrawable: false,
    transferable: false,
  },
  "Van/Truck": {
    bondFee: 4000,
    creditBonus: 10000,
    bonusDays: 7,
    withdrawable: false,
    transferable: false,
  },
};

export const sellerActivationRules = {
  upfrontActivationFee: 0,
  requiresKyc: true,
  requiresPhotoIntegrityCheck: true,
  note: "Libre ang activation ng bagong seller pero kailangan pumasa sa KYC at photo verification.",
};

// Proposed / adjustable higher rates (placeholder only — not a verified statutory/LTFRB mandate)
const baseRates: Record<Vehicle, number> = {
  Bicycle: 55,
  "E-Bike": 70,
  Motorcycle: 90,
  "Private Car": 200,
  "Van/Truck": 450,
};

const perKmRates: Record<Vehicle, number> = {
  Bicycle: 11,
  "E-Bike": 14,
  Motorcycle: 17,
  "Private Car": 30,
  "Van/Truck": 48,
};

const extraStopRates: Record<Vehicle, number> = {
  Bicycle: 20,
  "E-Bike": 22,
  Motorcycle: 30,
  "Private Car": 55,
  "Van/Truck": 85,
};

export const money = (value: number) =>
  new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP" }).format(value);

export const roundMoney = (value: number) =>
  Math.round((value + Number.EPSILON) * 100) / 100;

export function quoteDelivery(
  vehicle: Vehicle,
  stops: number,
  holiday = false,
  distanceKm = 0,
) {
  const safeStops = Math.max(1, stops || 1);
  const safeKm = Math.max(0, Number.isFinite(distanceKm) ? distanceKm : 0);
  const billableKm = Math.max(0, safeKm - 3);
  const distanceCharge = roundMoney(billableKm * perKmRates[vehicle]);
  const stopCharge = roundMoney((safeStops - 1) * extraStopRates[vehicle]);
  const base = roundMoney(baseRates[vehicle] + distanceCharge + stopCharge);
  const bonus = holiday ? roundMoney(base * 0.03) : 0;
  return {
    base,
    bonus,
    distanceKm: roundMoney(safeKm),
    total: roundMoney(base + bonus),
  };
}

export function loanQuote(principal: number) {
  const interest = roundMoney(principal * 0.1);
  return { interest, total: roundMoney(principal + interest) };
}

export function commissionSplit(fare: number, referred: boolean, holiday: boolean) {
  const owner = roundMoney(fare * (holiday ? 0.08 : 0.05));
  const insurance = roundMoney(fare * 0.02);
  const events = roundMoney(fare * 0.01);
  const referral = referred ? roundMoney(fare * 0.01) : 0;
  return {
    owner,
    insurance,
    events,
    referral,
    rider: roundMoney(fare - owner - insurance - events - referral),
  };
}

export const martBrackets = [
  "Food & Drinks",
  "Groceries & Essentials",
  "Gadgets & Tech",
  "Fashion & Personal",
  "Home & Services",
  "Others",
] as const;

export type MartBracket = (typeof martBrackets)[number];

const legacyBrackets: Record<string, MartBracket> = {
  Food: "Food & Drinks",
  Groceries: "Groceries & Essentials",
  Essentials: "Groceries & Essentials",
  Gadgets: "Gadgets & Tech",
};

/** Every product lands in exactly one of the six Mart brackets; unknown names go to Others. */
export function bracketOf(category: string): MartBracket {
  const match = martBrackets.find((item) => item === category);
  return match ?? legacyBrackets[category] ?? "Others";
}

export const listingDescriptionLimit = 1200;

/** Cleans an AI listing suggestion: a real description is required, the category must be a Mart bracket. */
export function normalizeListingSuggestion(raw: unknown) {
  if (typeof raw !== "object" || raw === null) return null;
  const description =
    "description" in raw && typeof raw.description === "string"
      ? raw.description.trim()
      : "";
  if (description.length < 10) return null;
  const category =
    "category" in raw && typeof raw.category === "string" ? raw.category : "";
  const reason =
    "reason" in raw && typeof raw.reason === "string" ? raw.reason.trim() : "";
  return {
    description: description.slice(0, listingDescriptionLimit),
    category: bracketOf(category),
    reason: reason.slice(0, 200),
  };
}
