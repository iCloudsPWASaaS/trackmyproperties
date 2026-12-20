export type Mortgage = { id: string; lender: string; balance: number; monthlyPayment: number; rate: number; dealEnd: string; notes: string };
export type Compliance = {
  insuranceExpiry: string; insuranceCounted: boolean;
  gasExpiry: string; gasCounted: boolean;
  electricalExpiry: string; electricalCounted: boolean;
  legionellaExpiry: string; legionellaCounted: boolean;
  smokeAlarmsExpiry: string; smokeAlarmsCounted: boolean;
  landlordRegExpiry: string; landlordRegCounted: boolean;
  insuranceDetails: string; boilerNotes: string;
};
export type Property = {
  id: string; name: string; address: string; postcode: string; bedrooms: number; floorArea: number; epc: string;
  photoUrl: string; status: "Occupied" | "Vacant" | "Marketing" | "Works planned";
  tenant: string; tenantContact: string; tenancyStart: string; monthlyRent: number;
  pricePaid: number; dateBought: string; currentValue: number; runningCosts: number;
  mortgages: Mortgage[]; totalOwed: number; totalMonthlyPayment: number; mortgageNotes: string;
  compliance: Compliance; notes: string;
};
export type Repair = {
  id: string; propertyId: string; issue: string; category: string; status: string; priority: string;
  cost: number; treatment: "P&L expense" | "Capitalised improvement"; reportedDate: string; completedDate: string;
  paid: boolean; contractor: string; invoiceRef: string; notes: string;
};
export type DocumentRef = { id: string; propertyId: string; type: string; name: string; notes: string; url?: string; createdAt: string };
export type PortfolioData = { properties: Property[]; repairs: Repair[]; documents: DocumentRef[] };

export const emptyCompliance = (): Compliance => ({
  insuranceExpiry: "", insuranceCounted: true,
  gasExpiry: "", gasCounted: true,
  electricalExpiry: "", electricalCounted: true,
  legionellaExpiry: "", legionellaCounted: true,
  smokeAlarmsExpiry: "", smokeAlarmsCounted: true,
  landlordRegExpiry: "", landlordRegCounted: true,
  insuranceDetails: "", boilerNotes: "",
});

export const emptyProperty = (): Property => ({
  id: "", name: "", address: "", postcode: "", bedrooms: 0, floorArea: 0, epc: "",
  photoUrl: "", status: "Occupied", tenant: "", tenantContact: "", tenancyStart: "", monthlyRent: 0,
  pricePaid: 0, dateBought: "", currentValue: 0, runningCosts: 0,
  mortgages: [], totalOwed: 0, totalMonthlyPayment: 0, mortgageNotes: "",
  compliance: emptyCompliance(), notes: "",
});

export const emptyPortfolio = (): PortfolioData => ({ properties: [], repairs: [], documents: [] });

export function uid() { return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4); }

export function propertyDebt(p: Property) {
  if (p.mortgages && p.mortgages.length) return p.mortgages.reduce((s, m) => s + (Number(m.balance) || 0), 0);
  return Number(p.totalOwed) || 0;
}
export function propertyMortgagePayment(p: Property) {
  if (p.mortgages && p.mortgages.length) return p.mortgages.reduce((s, m) => s + (Number(m.monthlyPayment) || 0), 0);
  return Number(p.totalMonthlyPayment) || 0;
}
export function propertyCashflow(p: Property) {
  return (Number(p.monthlyRent) || 0) - propertyMortgagePayment(p) - (Number(p.runningCosts) || 0);
}
export function propertyYield(p: Property) {
  const basis = (Number(p.pricePaid) || 0) || (Number(p.currentValue) || 0);
  if (!basis) return 0;
  return (((Number(p.monthlyRent) || 0) * 12) / basis) * 100;
}
export function propertyNetYield(p: Property) {
  const basis = (Number(p.pricePaid) || 0) || (Number(p.currentValue) || 0);
  if (!basis) return 0;
  return ((propertyCashflow(p) * 12) / basis) * 100;
}
export function complianceItems(p: Property) {
  const c = p.compliance || emptyCompliance();
  return [
    { key: "insuranceExpiry", label: "Insurance", date: c.insuranceExpiry, counted: c.insuranceCounted },
    { key: "gasExpiry", label: "Gas safety", date: c.gasExpiry, counted: c.gasCounted },
    { key: "electricalExpiry", label: "EICR", date: c.electricalExpiry, counted: c.electricalCounted },
    { key: "legionellaExpiry", label: "Legionella", date: c.legionellaExpiry, counted: c.legionellaCounted },
    { key: "smokeAlarmsExpiry", label: "Smoke alarms", date: c.smokeAlarmsExpiry, counted: c.smokeAlarmsCounted },
    { key: "landlordRegExpiry", label: "Landlord registration", date: c.landlordRegExpiry, counted: c.landlordRegCounted },
  ];
}
export function daysUntil(dateStr: string) {
  if (!dateStr) return null;
  const d = new Date(dateStr + "T00:00:00");
  if (isNaN(d.getTime())) return null;
  const now = new Date(); now.setHours(0,0,0,0);
  return Math.round((d.getTime() - now.getTime()) / 86400000);
}
export function complianceStatus(dateStr: string) {
  const days = daysUntil(dateStr);
  if (days === null) return "missing";
  if (days < 0) return "overdue";
  if (days <= 30) return "due";
  return "valid";
}
export function complianceScore(properties: Property[]) {
  let total = 0, ok = 0;
  for (const p of properties) {
    for (const item of complianceItems(p)) {
      if (!item.counted) continue;
      total++;
      if (complianceStatus(item.date) === "valid") ok++;
    }
  }
  return total ? Math.round((ok / total) * 100) : 100;
}
export function portfolioTotals(data: PortfolioData) {
  const props = data.properties || [];
  const value = props.reduce((s, p) => s + (Number(p.currentValue) || 0), 0);
  const rent = props.reduce((s, p) => s + (Number(p.monthlyRent) || 0), 0);
  const debt = props.reduce((s, p) => s + propertyDebt(p), 0);
  const equity = value - debt;
  const cashflow = props.reduce((s, p) => s + propertyCashflow(p), 0);
  const ltv = value ? (debt / value) * 100 : 0;
  const yieldAvg = props.length ? props.reduce((s, p) => s + propertyYield(p), 0) / props.length : 0;
  return { value, rent, debt, equity, cashflow, ltv, yieldAvg, count: props.length };
}
export function fmtMoney(n: number) {
  const sign = n < 0 ? "-" : "";
  return sign + "£" + Math.abs(Math.round(n)).toLocaleString("en-GB");
}
export function fmtDate(d: string) {
  if (!d) return "—";
  const dt = new Date(d + "T00:00:00");
  if (isNaN(dt.getTime())) return d;
  return dt.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}
