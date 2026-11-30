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
export const vehicles = ["Bicycle", "E-Bike", "Motorcycle", "Private Car", "Van/Truck"] as const;
export type Vehicle = (typeof vehicles)[number];
const baseRates: Record<Vehicle, number> = {
  Bicycle: 40,
  "E-Bike": 50,
  Motorcycle: 65,
  "Private Car": 150,
  "Van/Truck": 350,
};
export const money = (value: number) =>
  new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP" }).format(value);
export const roundMoney = (value: number) => Math.round((value + Number.EPSILON) * 100) / 100;
export function quoteDelivery(vehicle: Vehicle, stops: number, holiday = false) {
  const base = roundMoney(baseRates[vehicle] * stops);
  const bonus = holiday ? roundMoney(base * 0.03) : 0;
  return { base, bonus, total: roundMoney(base + bonus) };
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
