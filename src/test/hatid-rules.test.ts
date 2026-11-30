import { describe, it, expect } from "vitest";
import { defaultSettings, quoteDelivery, loanQuote, commissionSplit } from "@/lib/hatid-rules";
describe("Hatid Ko financial rules", () => {
  it("disables lending by default", () => expect(defaultSettings.creditLoanEnabled).toBe(false));
  it("disables passenger rides by default", () =>
    expect(defaultSettings.passengerRideEnabled).toBe(false));
  it("adds 3% holiday fare", () =>
    expect(quoteDelivery("Motorcycle", 2, true)).toEqual({ base: 130, bonus: 3.9, total: 133.9 }));
  it("charges 10% interest on both loan terms", () =>
    expect(loanQuote(1000)).toEqual({ interest: 100, total: 1100 }));
  it("sets COD minimum to 50 pesos", () => expect(defaultSettings.minCodBalance).toBe(50));
  it("sets simultaneous delivery limit to 3", () =>
    expect(defaultSettings.maxActiveDeliveries).toBe(3));
  it("requires 100 pesos minimum cash-out", () =>
    expect(defaultSettings.minimumWithdrawal).toBe(100));
  it("sets rewarded ad amount to 0.25 pesos", () => expect(defaultSettings.adReward).toBe(0.25));
  it("sets short-term repayment to 15 days", () => expect(defaultSettings.shortTermDays).toBe(15));
  it("sets long-term repayment to 45 days", () => expect(defaultSettings.longTermDays).toBe(45));
  it("splits normal direct fare 5/2/1 with 92% rider", () =>
    expect(commissionSplit(100, false, false)).toEqual({
      owner: 5,
      insurance: 2,
      events: 1,
      referral: 0,
      rider: 92,
    }));
  it("splits holiday direct fare 8/2/1 with 89% rider", () =>
    expect(commissionSplit(100, false, true)).toEqual({
      owner: 8,
      insurance: 2,
      events: 1,
      referral: 0,
      rider: 89,
    }));
  it("splits normal referred fare 5/2/1/1 with 91% rider", () =>
    expect(commissionSplit(100, true, false)).toEqual({
      owner: 5,
      insurance: 2,
      events: 1,
      referral: 1,
      rider: 91,
    }));
  it("splits holiday referred fare 8/2/1/1 with 88% rider", () =>
    expect(commissionSplit(100, true, true)).toEqual({
      owner: 8,
      insurance: 2,
      events: 1,
      referral: 1,
      rider: 88,
    }));
});
