"use client";
import { useMemo, useState } from "react";
import { PortfolioData, fmtMoney } from "@/lib/portfolio";

export function Planner({ data }: { data: PortfolioData }) {
  const base = useMemo(() => {
    const value = data.properties.reduce((s,p)=>s+(Number(p.currentValue)||0),0);
    const debt = data.properties.reduce((s,p)=>s+(p.mortgages?.length?p.mortgages.reduce((a,m)=>a+(Number(m.balance)||0),0):(Number(p.totalOwed)||0)),0);
    const rent = data.properties.reduce((s,p)=>s+(Number(p.monthlyRent)||0),0);
    const mortgagePay = data.properties.reduce((s,p)=>s+(p.mortgages?.length?p.mortgages.reduce((a,m)=>a+(Number(m.monthlyPayment)||0),0):(Number(p.totalMonthlyPayment)||0)),0);
    const costs = data.properties.reduce((s,p)=>s+(Number(p.runningCosts)||0),0) + mortgagePay;
    return { value, debt, rent, costs, cashflow: rent-costs, equity: value-debt };
  }, [data]);
  const [rentDelta, setRentDelta] = useState(0);
  const [rateDelta, setRateDelta] = useState(0);
  const [buyPrice, setBuyPrice] = useState(200000);
  const [buyRent, setBuyRent] = useState(1200);
  const [buyDepositPct, setBuyDepositPct] = useState(25);
  const mortgageImpact = (base.debt * (rateDelta/100)) / 12;
  const adjustedCash = base.cashflow + (base.rent * (rentDelta/100)) - mortgageImpact;
  const buyDebt = buyPrice * (1 - buyDepositPct/100);
  const buyMortgage = (buyDebt * 0.055) / 12;
  const buyCash = buyRent - buyMortgage - (buyPrice * 0.01 / 12);
  const newCash = adjustedCash + buyCash;
  return (
    <div className="space-y-6">
      <div><h1 className="text-3xl font-extrabold tracking-tight">Growth planner</h1><p className="text-sm text-[#6a7c73]">Test a rent change, rate change, or next purchase before you commit. Figures are illustrative.</p></div>
      <div className="grid lg:grid-cols-3 gap-4">
        <div className="card p-5 space-y-4">
          <h2 className="font-bold">Scenario</h2>
          <label className="block"><div className="label">Rent change (%)</div><input className="input" type="number" value={rentDelta} onChange={e=>setRentDelta(Number(e.target.value))} /></label>
          <label className="block"><div className="label">Interest rate change (+/- %)</div><input className="input" type="number" step="0.1" value={rateDelta} onChange={e=>setRateDelta(Number(e.target.value))} /></label>
          <div className="border-t pt-4" style={{borderColor:"var(--line)"}}>
            <h3 className="font-semibold mb-3">Hypothetical next purchase</h3>
            <label className="block mb-3"><div className="label">Purchase price (£)</div><input className="input" type="number" value={buyPrice} onChange={e=>setBuyPrice(Number(e.target.value))} /></label>
            <label className="block mb-3"><div className="label">Expected monthly rent (£)</div><input className="input" type="number" value={buyRent} onChange={e=>setBuyRent(Number(e.target.value))} /></label>
            <label className="block"><div className="label">Deposit (%)</div><input className="input" type="number" value={buyDepositPct} onChange={e=>setBuyDepositPct(Number(e.target.value))} /></label>
          </div>
        </div>
        <div className="card p-5">
          <h2 className="font-bold mb-4">Current position</h2>
          <dl className="space-y-3 text-sm">
            <Row k="Portfolio value" v={fmtMoney(base.value)} />
            <Row k="Debt" v={fmtMoney(base.debt)} />
            <Row k="Equity" v={fmtMoney(base.equity)} />
            <Row k="Monthly rent" v={fmtMoney(base.rent)} />
            <Row k="Monthly cashflow" v={fmtMoney(base.cashflow)} />
          </dl>
        </div>
        <div className="card p-5 bg-[#fbfdfc]">
          <h2 className="font-bold mb-4">Projected position</h2>
          <dl className="space-y-3 text-sm">
            <Row k="Adjusted cashflow (existing)" v={fmtMoney(adjustedCash)} />
            <Row k="Rate change impact" v={`${mortgageImpact>=0?"-":"+"}${fmtMoney(Math.abs(mortgageImpact))}/mo`} />
            <Row k="New purchase cashflow (est.)" v={fmtMoney(buyCash)} />
            <Row k="New total monthly cashflow" v={fmtMoney(newCash)} />
            <Row k="Cash needed for deposit" v={fmtMoney(buyPrice * (buyDepositPct/100))} />
            <Row k="New portfolio debt" v={fmtMoney(base.debt + buyDebt)} />
          </dl>
          <p className="text-xs text-[#6a7c73] mt-4">Illustrative only. Not financial advice. New-purchase mortgage estimate assumes 5.5% interest-only.</p>
        </div>
      </div>
    </div>
  );
}
function Row({k,v}:{k:string;v:string}) { return <div className="flex items-center justify-between gap-4 border-b pb-2 last:border-0" style={{borderColor:"var(--line)"}}><dt className="text-[#556a61]">{k}</dt><dd className="font-semibold">{v}</dd></div>; }
