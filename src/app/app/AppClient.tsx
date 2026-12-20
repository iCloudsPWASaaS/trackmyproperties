"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  PortfolioData, Property, Repair,
  emptyPortfolio, emptyProperty, uid, fmtMoney, fmtDate, propertyCashflow, propertyDebt,
  propertyYield, portfolioTotals, complianceItems, complianceStatus, complianceScore, daysUntil
} from "@/lib/portfolio";
import { demoPortfolio } from "@/lib/demo";
import { Planner } from "@/components/Planner";
import { MapView } from "@/components/MapView";
import { FilesView } from "@/components/FilesView";
import { PropertyModal, RepairModal } from "@/components/AppParts";
import { SettingsView } from "@/components/SettingsView";

type Tab = "dashboard"|"properties"|"compliance"|"mortgages"|"performance"|"plan"|"map"|"files"|"settings";
const NAV: {group:string; items:{id:Tab; label:string; icon:string}[]}[] = [
  { group: "Overview", items: [{id:"dashboard", label:"Dashboard", icon:"home"}] },
  { group: "Portfolio", items: [{id:"properties", label:"Properties", icon:"building"}, {id:"compliance", label:"Compliance", icon:"shield"}] },
  { group: "Money", items: [{id:"mortgages", label:"Mortgages", icon:"bank"}, {id:"performance", label:"Performance", icon:"chart"}, {id:"plan", label:"Plan", icon:"plan"}] },
  { group: "Tools", items: [{id:"map", label:"Map", icon:"map"}, {id:"files", label:"Files & data", icon:"folder"}, {id:"settings", label:"Settings", icon:"settings"}] },
];
const ALL_TABS = NAV.flatMap(g=>g.items);

function Icon({name, className=""}:{name:string; className?:string}) {
  const c = `w-5 h-5 ${className}`;
  const common = { className:c, fill:"none", stroke:"currentColor", strokeWidth:1.8, strokeLinecap:"round" as const, strokeLinejoin:"round" as const };
  if (name==="home") return <svg {...common} viewBox="0 0 24 24"><path d="M3 10.5 12 3l9 7.5"/><path d="M5.5 9.8V21h13V9.8"/></svg>;
  if (name==="building") return <svg {...common} viewBox="0 0 24 24"><path d="M3 21h18"/><path d="M6 21V7l6-4 6 4v14"/><path d="M9 10h.01M12 10h.01M15 10h.01M9 14h.01M12 14h.01M15 14h.01M10 21v-4h4v4"/></svg>;
  if (name==="shield") return <svg {...common} viewBox="0 0 24 24"><path d="M12 3 20 6v5c0 5.25-3.4 8.74-8 10-4.6-1.26-8-4.75-8-10V6l8-3Z"/><path d="m9 12 2 2 4-5"/></svg>;
  if (name==="bank") return <svg {...common} viewBox="0 0 24 24"><path d="M3 9l9-6 9 6"/><path d="M4 9h16"/><path d="M6 9v8M10 9v8M14 9v8M18 9v8"/><path d="M4 17h16v4H4z"/></svg>;
  if (name==="chart") return <svg {...common} viewBox="0 0 24 24"><path d="M4 20h16"/><path d="M7 16V9"/><path d="M12 20V4"/><path d="M17 20v-7"/></svg>;
  if (name==="plan") return <svg {...common} viewBox="0 0 24 24"><path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4z"/><path d="M13 17h7"/></svg>;
  if (name==="map") return <svg {...common} viewBox="0 0 24 24"><path d="M9 18 3 21V6l6-3 6 3 6-3v15l-6 3-6-3Z"/><path d="M9 3v15M15 6v15"/></svg>;
  if (name==="folder") return <svg {...common} viewBox="0 0 24 24"><path d="M3 7.5A1.5 1.5 0 0 1 4.5 6H9l2 2h8.5A1.5 1.5 0 0 1 21 9.5v9A1.5 1.5 0 0 1 19.5 20h-15A1.5 1.5 0 0 1 3 18.5v-11Z"/></svg>;
  if (name==="menu") return <svg {...common} viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></svg>;
  if (name==="plus") return <svg {...common} viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>;
  if (name==="logout") return <svg {...common} viewBox="0 0 24 24"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/></svg>;
  if (name==="settings") return <svg {...common} viewBox="0 0 24 24"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 1-2.02.08l-.16-.09a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.2a2 2 0 0 1-1 1.72l-.15.1a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.16-.1a2 2 0 0 1 2.02.1l.15.08a2 2 0 0 1 1 1.74V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.74l.15-.08a2 2 0 0 1 2.02-.1l.16.1a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.1a2 2 0 0 1-1-1.72v-.2a2 2 0 0 1 1-1.72l.15-.1a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.16.1a2 2 0 0 1-2.02-.1l-.15-.08a2 2 0 0 1-1-1.74V4a2 2 0 0 0-2-2Z"/><circle cx="12" cy="12" r="3"/></svg>;
  return <span className={c} />;
}

function statusPill(status: string) {
  if (status === "valid") return <span className="pill pill-ok">Valid</span>;
  if (status === "due") return <span className="pill pill-warn">Due soon</span>;
  if (status === "overdue") return <span className="pill pill-bad">Overdue</span>;
  return <span className="pill pill-muted">Missing</span>;
}

export default function AppPage() {
  const sp = useSearchParams();
  const demoN = sp.get("demo");
  const isDemo = !!demoN;
  const [tab, setTab] = useState<Tab>("dashboard");
  const [data, setData] = useState<PortfolioData>(emptyPortfolio());
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const [editing, setEditing] = useState<Property | null>(null);
  const [editingRepair, setEditingRepair] = useState<Repair | null>(null);
  const [filter, setFilter] = useState("");
  const [mobileNav, setMobileNav] = useState(false);

  useEffect(() => { (async () => {
    if (isDemo) {
      setData(demoPortfolio(Number(demoN || 10)));
      setUser({ demo: true, email: "demo@local", firstName: "Demo" });
      setLoading(false);
      return;
    }
    try {
      const me = await fetch("/api/auth/me").then(r=>r.json());
      if (!me.user) { window.location.href = "/#auth"; return; }
      setUser(me.user);
      const p = await fetch("/api/portfolio").then(r=>r.json());
      if (p.data) setData({ ...emptyPortfolio(), ...p.data });
    } catch { setNotice("Could not load account data."); }
    setLoading(false);
  })(); }, [isDemo, demoN]);

  async function persist(next: PortfolioData) {
    setData(next);
    if (isDemo) return;
    setSaving(true);
    try {
      await fetch("/api/portfolio", { method:"PUT", headers:{"Content-Type":"application/json"}, body: JSON.stringify({ data: next }) });
      setNotice("Saved"); setTimeout(()=>setNotice(""), 1500);
    } catch { setNotice("Save failed"); }
    setSaving(false);
  }
  function upsertProperty(p: Property) { const exists = data.properties.some(x=>x.id===p.id); persist({ ...data, properties: exists ? data.properties.map(x=>x.id===p.id?p:x) : [...data.properties, p] }); setEditing(null); }
  function deleteProperty(id: string) { if (!confirm("Delete this property?")) return; persist({ ...data, properties: data.properties.filter(p=>p.id!==id), repairs: data.repairs.filter(r=>r.propertyId!==id) }); setEditing(null); }
  function upsertRepair(rp: Repair) { const exists = data.repairs.some(x=>x.id===rp.id); persist({ ...data, repairs: exists ? data.repairs.map(x=>x.id===rp.id?rp:x) : [...data.repairs, rp] }); setEditingRepair(null); }
  function deleteRepair(id: string) { if(confirm("Delete this repair?")) { persist({ ...data, repairs: data.repairs.filter(r=>r.id!==id) }); setEditingRepair(null); } }
  async function logout() { await fetch("/api/auth/logout", {method:"POST"}); window.location.href="/"; }
  function exportData() { const a=document.createElement("a"); a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:"application/json"})); a.download="trackmyproperties-backup.json"; a.click(); }
  function importData(file: File) { const reader=new FileReader(); reader.onload=()=>{ try{ persist({ ...emptyPortfolio(), ...JSON.parse(String(reader.result)) }); } catch { alert("Invalid backup file."); } }; reader.readAsText(file); }

  const totals = useMemo(()=>portfolioTotals(data), [data]);
  const score = useMemo(()=>complianceScore(data.properties), [data.properties]);
  const filteredProps = data.properties.filter(p => [p.name,p.address,p.postcode,p.tenant].join(" ").toLowerCase().includes(filter.toLowerCase()));
  const reminders = useMemo(() => {
    const out: {property:string; label:string; date:string; days:number; status:string}[] = [];
    for (const p of data.properties) {
      for (const item of complianceItems(p)) {
        if (!item.counted) continue;
        const days = daysUntil(item.date);
        if (days === null) out.push({ property:p.name||p.address, label:item.label, date:item.date, days:9999, status:"missing" });
        else if (days <= 30) out.push({ property:p.name||p.address, label:item.label, date:item.date, days, status: days < 0 ? "overdue":"due" });
      }
      for (const m of p.mortgages||[]) {
        const days = daysUntil(m.dealEnd);
        if (days !== null && days <= 183) out.push({ property:p.name||p.address, label:`Mortgage deal (${m.lender||"lender"})`, date:m.dealEnd, days, status: days < 0 ? "overdue":"due" });
      }
    }
    return out.sort((a,b)=>a.days-b.days).slice(0,30);
  }, [data.properties]);
  const attentionCount = reminders.filter(r=>r.status!=="missing").length + reminders.filter(r=>r.status==="missing").length;
  const best = useMemo(()=>[...data.properties].sort((a,b)=>propertyCashflow(b)-propertyCashflow(a))[0], [data.properties]);
  const worst = useMemo(()=>[...data.properties].sort((a,b)=>propertyCashflow(a)-propertyCashflow(b))[0], [data.properties]);

  if (loading) return <div className="min-h-screen flex items-center justify-center bg-[#f6f8f7] text-[#556a61]"><div className="flex items-center gap-3"><div className="h-8 w-8 rounded-lg bg-[#1f7a5a] text-white flex items-center justify-center font-bold">T</div><span>Loading your portfolio...</span></div></div>;

  const nav = (
    <div className="flex flex-col h-full">
      <div className="px-5 py-5 border-b" style={{borderColor:"var(--line)"}}>
        <Link href="/" className="flex items-center gap-2.5 font-extrabold text-[#173f31]">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#1f7a5a] text-white">T</span>
          <span className="text-[17px] tracking-tight">TrackMyProperties</span>
        </Link>
      </div>
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {NAV.map(group => (
          <div key={group.group}>
            <div className="px-3 mb-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#7a8a84]">{group.group}</div>
            <div className="space-y-0.5">
              {group.items.map(item => {
                const active = tab === item.id;
                return (
                  <button key={item.id} onClick={()=>{ setTab(item.id); setMobileNav(false); }}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition ${active?"bg-[#eaf5f1] text-[#175c45]":"text-[#4f655b] hover:bg-[#f4f8f7] hover:text-[#173f31]"}`}>
                    <Icon name={item.icon} className={active?"text-[#1f7a5a]":"text-[#7a8a84]"} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>
      <div className="p-4 border-t mt-auto" style={{borderColor:"var(--line)"}}>
        {isDemo && <div className="mb-3 px-3 py-2 rounded-xl bg-amber-50 border border-amber-100 text-xs text-amber-800"><span className="font-semibold">Demo mode</span><div className="mt-0.5 text-amber-700">Changes are not saved to an account.</div></div>}
        <div className="flex items-center gap-3 px-2">
          <div className="h-9 w-9 rounded-full bg-[#dfece7] text-[#175c45] flex items-center justify-center font-semibold text-sm shrink-0">{(user?.firstName?.[0] || user?.email?.[0] || "U").toUpperCase()}</div>
          <div className="min-w-0 flex-1">
            <div className="text-sm font-medium text-[#173f31] truncate">{user?.firstName ? `${user.firstName} ${user.lastName||""}` : (isDemo ? "Demo landlord" : "Account")}</div>
            <div className="text-xs text-[#6a7c73] truncate">{user?.email || ""}</div>
          </div>
        </div>
        <div className="mt-3 flex gap-2">
          {isDemo ? <Link href="/" className="btn btn-ghost w-full text-xs">Exit demo</Link> : <button onClick={logout} className="btn btn-ghost w-full text-xs justify-center gap-2"><Icon name="logout" className="w-4 h-4" />Sign out</button>}
        </div>
      </div>
    </div>
  );

  const activeLabel = ALL_TABS.find(t=>t.id===tab)?.label || "Dashboard";

  return (
    <div className="min-h-screen bg-[#f6f8f7]">
      {/* Mobile sidebar */}
      {mobileNav && <div className="fixed inset-0 z-40 lg:hidden">
        <div className="absolute inset-0 bg-black/30" onClick={()=>setMobileNav(false)} />
        <aside className="absolute left-0 top-0 bottom-0 w-[290px] max-w-[85vw] bg-white border-r shadow-xl" style={{borderColor:"var(--line)"}}>{nav}</aside>
      </div>}

      <div className="lg:pl-[280px]">
        {/* Desktop sidebar */}
        <aside className="hidden lg:block fixed inset-y-0 left-0 w-[280px] bg-white border-r z-30" style={{borderColor:"var(--line)"}}>{nav}</aside>

        {/* Top bar */}
        <header className="sticky top-0 z-20 bg-[#f6f8f7]/90 backdrop-blur border-b" style={{borderColor:"var(--line)"}}>
          <div className="px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <button onClick={()=>setMobileNav(true)} className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-xl border bg-white text-[#556a61]" style={{borderColor:"var(--line)"}} aria-label="Open menu"><Icon name="menu" /></button>
              <div className="min-w-0">
                <div className="text-xs text-[#6a7c73] hidden sm:block">TrackMyProperties</div>
                <div className="font-semibold text-[#173f31] truncate">{activeLabel}</div>
              </div>
            </div>
            <div className="flex items-center gap-2 sm:gap-3">
              {notice && <span className="text-xs sm:text-sm text-[#1f7a5a]">{notice}</span>}
              {saving && <span className="text-xs sm:text-sm text-[#6a7c73]">Saving...</span>}
              {isDemo && <span className="hidden sm:inline-flex pill bg-amber-100 text-amber-800">Demo</span>}
              <button onClick={()=>setEditing({...emptyProperty(), id: uid()})} className="btn btn-primary gap-2 px-3 sm:px-4"><Icon name="plus" className="w-4 h-4" /><span className="hidden sm:inline">Add</span><span className="sm:hidden">Add</span></button>
            </div>
          </div>
        </header>

        <main className="px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {tab === "dashboard" && (<>
          <div className="flex items-end justify-between gap-4 flex-wrap">
            <div><p className="text-sm text-[#6a7c73] mb-1">Today</p><h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#12211a]">Dashboard</h1></div>
            <div className="text-sm text-[#6a7c73]">{new Date().toLocaleDateString("en-GB",{weekday:"long", day:"numeric", month:"long", year:"numeric"})}</div>
          </div>

          <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
            <Stat label="Portfolio value" value={fmtMoney(totals.value)} sub={`${totals.count} properties`} />
            <Stat label="Monthly rent" value={fmtMoney(totals.rent)} sub={`${fmtMoney(totals.cashflow)} net cashflow`} />
            <Stat label="Est. equity" value={fmtMoney(totals.equity)} sub={`${fmtMoney(totals.debt)} debt`} />
            <Stat label="Compliance" value={`${score}%`} sub={`${attentionCount} items to review`} tone={score>=90?"good":score>=70?"warn":"bad"} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <MiniStat label="Avg. yield" value={`${totals.yieldAvg.toFixed(1)}%`} />
            <MiniStat label="Best cashflow" value={best ? (best.name||best.address) : "—"} sub={best ? `${fmtMoney(propertyCashflow(best))}/mo` : "Add a property"} />
            <MiniStat label="Needs attention" value={worst ? (worst.name||worst.address) : "—"} sub={worst ? `${fmtMoney(propertyCashflow(worst))}/mo` : "Add a property"} />
          </div>

          <div className="grid xl:grid-cols-2 gap-6">
            <div className="card p-5">
              <div className="flex items-center justify-between mb-4 gap-3"><div><h2 className="font-bold text-lg text-[#173f31]">Reminders</h2><p className="text-sm text-[#6a7c73]">Next 30 days, overdue & missing</p></div><span className="pill pill-muted">{reminders.length}</span></div>
              <div className="space-y-3 max-h-[380px] overflow-auto pr-1">
                {reminders.length===0 && <p className="text-sm text-[#6a7c73] py-6 text-center">No upcoming reminders. Add properties and certificate dates to see alerts here.</p>}
                {reminders.map((r,i)=>(<div key={i} className="flex items-start justify-between gap-3 text-sm border-b last:border-0 pb-3 last:pb-0" style={{borderColor:"var(--line)"}}>
                  <div className="min-w-0"><div className="font-medium text-[#22342d] truncate">{r.label} <span className="text-[#6a7c73] font-normal">· {r.property}</span></div>
                  <div className="text-[#6a7c73] mt-0.5">{r.date ? fmtDate(r.date) : "No date set"} {r.days<9999 && <span className="ml-1">({r.days < 0 ? `${Math.abs(r.days)} days overdue` : `${r.days} days`})</span>}</div></div>
                  <div className="shrink-0">{statusPill(r.status==="missing"?"missing":r.days<0?"overdue":"due")}</div>
                </div>))}
              </div>
            </div>
            <div className="card p-5">
              <div className="flex items-center justify-between mb-4 gap-3"><div><h2 className="font-bold text-lg text-[#173f31]">Properties snapshot</h2><p className="text-sm text-[#6a7c73]">Cashflow and yield at a glance</p></div><button onClick={()=>setTab("properties")} className="text-sm text-[#1f7a5a] font-semibold hover:underline">View all</button></div>
              <div className="space-y-3">
                {data.properties.slice(0,6).map(p=>(<button key={p.id} onClick={()=>setEditing(JSON.parse(JSON.stringify(p)))} className="w-full flex items-center justify-between gap-3 text-sm border-b last:border-0 pb-3 last:pb-0 text-left hover:bg-[#fafcfb] -mx-2 px-2 py-1 rounded-lg" style={{borderColor:"var(--line)"}}>
                  <div className="min-w-0"><div className="font-medium text-[#22342d] truncate">{p.name || p.address || "Untitled property"}</div><div className="text-[#6a7c73] truncate">{p.postcode || "No postcode"} · {p.status}</div></div>
                  <div className="text-right shrink-0"><div className={`font-semibold ${propertyCashflow(p)>=0?"text-[#1a6a4f]":"text-[#b4232c]"}`}>{fmtMoney(propertyCashflow(p))}<span className="text-[#6a7c73] font-normal">/mo</span></div><div className="text-[#6a7c73]">{propertyYield(p).toFixed(1)}% yield</div></div>
                </button>))}
                {data.properties.length===0 && <div className="py-8 text-center"><p className="text-sm text-[#6a7c73] mb-3">No properties yet.</p><button onClick={()=>setEditing({...emptyProperty(), id: uid()})} className="btn btn-primary">Add your first property</button></div>}
              </div>
            </div>
          </div>

          <div className="card p-5">
            <div className="flex items-center justify-between mb-4 gap-4 flex-wrap">
              <div><h2 className="font-bold text-lg text-[#173f31]">Repairs & improvements</h2><p className="text-sm text-[#6a7c73]">Track repairs, costs and improvements.</p></div>
              <button onClick={()=>setEditingRepair({ id:uid(), propertyId:data.properties[0]?.id||"", issue:"", category:"Other", status:"Reported", priority:"Normal", cost:0, treatment:"P&L expense", reportedDate:new Date().toISOString().slice(0,10), completedDate:"", paid:false, contractor:"", invoiceRef:"", notes:"" })} className="btn btn-ghost">+ Add repair</button>
            </div>
            <div className="overflow-auto -mx-1"><table className="min-w-full text-sm">
              <thead className="bg-[#f7faf9] text-[#556a61]"><tr>{["Property","Issue","Status","Priority","Cost","Date"].map(h=><th key={h} className="text-left px-3 py-2.5 font-semibold">{h}</th>)}</tr></thead>
              <tbody>
                {data.repairs.slice().reverse().slice(0,8).map(r=>{ const prop=data.properties.find(p=>p.id===r.propertyId); return (
                  <tr key={r.id} className="border-t cursor-pointer hover:bg-[#fafcfb]" style={{borderColor:"var(--line)"}} onClick={()=>setEditingRepair({...r})}>
                    <td className="px-3 py-3">{prop?.name||"—"}</td><td className="px-3 py-3 font-medium text-[#22342d]">{r.issue}</td><td className="px-3 py-3">{r.status}</td><td className="px-3 py-3">{r.priority}</td><td className="px-3 py-3">{fmtMoney(Number(r.cost)||0)}</td><td className="px-3 py-3 text-[#6a7c73]">{fmtDate(r.reportedDate)}</td>
                  </tr>); })}
                {data.repairs.length===0 && <tr><td colSpan={6} className="px-3 py-8 text-center text-[#6a7c73]">No repairs logged.</td></tr>}
              </tbody>
            </table></div>
          </div>
        </>)}

        {tab === "properties" && (<>
          <div className="flex items-end justify-between gap-4 flex-wrap">
            <div><h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#12211a]">Properties</h1><p className="text-sm text-[#6a7c73] mt-1">Every property, rent, mortgage and certificate in one place.</p></div>
            <div className="flex gap-2 w-full sm:w-auto"><input className="input sm:w-64" placeholder="Search properties..." value={filter} onChange={e=>setFilter(e.target.value)} /><button onClick={()=>setEditing({...emptyProperty(), id: uid()})} className="btn btn-primary shrink-0">+ Add</button></div>
          </div>
          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredProps.map(p=>(<button key={p.id} onClick={()=>setEditing(JSON.parse(JSON.stringify(p)))} className="card p-5 text-left hover:border-[#1f7a5a] hover:shadow-sm transition group">
              <div className="flex items-start justify-between gap-3 mb-4"><div className="min-w-0"><div className="font-bold text-lg leading-tight text-[#173f31] truncate">{p.name || "Untitled property"}</div><div className="text-sm text-[#6a7c73] truncate">{p.address || "No address"}{p.postcode?`, ${p.postcode}`:""}</div></div><span className={`pill shrink-0 ${p.status==="Occupied"?"pill-ok":p.status==="Vacant"?"pill-bad":"pill-muted"}`}>{p.status}</span></div>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div><div className="text-[#6a7c73]">Rent</div><div className="font-semibold text-[#22342d]">{fmtMoney(Number(p.monthlyRent)||0)}</div></div>
                <div><div className="text-[#6a7c73]">Cashflow</div><div className={`font-semibold ${propertyCashflow(p)>=0?"text-[#1a6a4f]":"text-[#b4232c]"}`}>{fmtMoney(propertyCashflow(p))}</div></div>
                <div><div className="text-[#6a7c73]">Yield</div><div className="font-semibold text-[#22342d]">{propertyYield(p).toFixed(1)}%</div></div>
                <div><div className="text-[#6a7c73]">Compliance</div><div className="font-semibold text-[#22342d]">{complianceScore([p])}%</div></div>
              </div>
            </button>))}
            {filteredProps.length===0 && <div className="card p-10 text-center text-[#6a7c73] md:col-span-2 xl:col-span-3">No properties found. <button onClick={()=>setEditing({...emptyProperty(), id: uid()})} className="text-[#1f7a5a] font-semibold hover:underline ml-1">Add one</button></div>}
          </div>
        </>)}

        {tab === "compliance" && (<>
          <div><h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#12211a]">Compliance</h1><p className="text-sm text-[#6a7c73] mt-1">Certificate and registration dates across your portfolio.</p></div>
          <div className="card overflow-auto"><table className="min-w-full text-sm">
            <thead className="bg-[#f7faf9] text-[#556a61]"><tr><th className="text-left px-4 py-3 font-semibold sticky left-0 bg-[#f7faf9]">Property</th>{["Insurance","Gas safety","EICR","Legionella","Smoke alarms","Landlord reg."].map(h=><th key={h} className="text-left px-4 py-3 font-semibold whitespace-nowrap">{h}</th>)}</tr></thead>
            <tbody>
              {data.properties.map(p => (<tr key={p.id} className="border-t hover:bg-[#fafcfb]" style={{borderColor:"var(--line)"}}>
                <td className="px-4 py-3 font-medium whitespace-nowrap sticky left-0 bg-white">{p.name || p.address}</td>
                {complianceItems(p).map(item => { const s = complianceStatus(item.date); return <td key={item.key} className="px-4 py-3 whitespace-nowrap">{!item.counted ? <span className="text-[#98a7a1]">N/A</span> : <div className="space-y-1.5"><div className="text-[#22342d]">{item.date?fmtDate(item.date):"—"}</div>{statusPill(s)}</div>}</td>; })}
              </tr>))}
              {data.properties.length===0 && <tr><td className="px-4 py-10 text-center text-[#6a7c73]" colSpan={7}>No properties yet.</td></tr>}
            </tbody>
          </table></div>
        </>)}

        {tab === "mortgages" && (<>
          <div><h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#12211a]">Mortgages</h1><p className="text-sm text-[#6a7c73] mt-1">Deal end dates and balances. Reminders appear on the dashboard 6/3/1 months before a deal ends.</p></div>
          <div className="card overflow-auto"><table className="min-w-full text-sm">
            <thead className="bg-[#f7faf9] text-[#556a61]"><tr>{["Property","Lender","Balance","Monthly","Rate","Deal end","Status"].map(h=><th key={h} className="text-left px-4 py-3 font-semibold whitespace-nowrap">{h}</th>)}</tr></thead>
            <tbody>
              {data.properties.flatMap(p => { const ms=(p.mortgages&&p.mortgages.length)?p.mortgages:[{id:p.id+"-s",lender:"(total)",balance:p.totalOwed,monthlyPayment:p.totalMonthlyPayment,rate:0,dealEnd:"",notes:""}]; return ms.map((m,idx)=>{ const days=daysUntil(m.dealEnd); const s=days===null?"missing":days<0?"overdue":days<=183?"due":"valid"; return (
                <tr key={p.id+idx} className="border-t hover:bg-[#fafcfb]" style={{borderColor:"var(--line)"}}>
                  <td className="px-4 py-3 font-medium text-[#22342d]">{p.name||p.address}</td><td className="px-4 py-3">{m.lender||"—"}</td><td className="px-4 py-3">{fmtMoney(Number(m.balance)||0)}</td><td className="px-4 py-3">{fmtMoney(Number(m.monthlyPayment)||0)}</td><td className="px-4 py-3">{m.rate?`${m.rate}%`:"—"}</td><td className="px-4 py-3">{m.dealEnd?fmtDate(m.dealEnd):"—"}</td><td className="px-4 py-3">{m.dealEnd?statusPill(s):<span className="text-[#98a7a1]">No deal date</span>}</td>
                </tr>); }); })}
              {data.properties.length===0 && <tr><td className="px-4 py-10 text-center text-[#6a7c73]" colSpan={7}>No properties yet.</td></tr>}
            </tbody>
          </table></div>
        </>)}

        {tab === "performance" && (<>
          <div><h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#12211a]">Performance</h1><p className="text-sm text-[#6a7c73] mt-1">Yield, cashflow and equity by property.</p></div>
          <div className="card overflow-auto"><table className="min-w-full text-sm">
            <thead className="bg-[#f7faf9] text-[#556a61]"><tr>{["Property","Value","Debt","Equity","Rent/mo","Cashflow/mo","Gross yield","Net yield"].map(h=><th key={h} className="text-left px-4 py-3 font-semibold whitespace-nowrap">{h}</th>)}</tr></thead>
            <tbody>
              {[...data.properties].sort((a,b)=>propertyYield(b)-propertyYield(a)).map(p=>{ const debt=propertyDebt(p); const cf=propertyCashflow(p); const basis=(Number(p.pricePaid)||0)||(Number(p.currentValue)||0); const ny=basis?((cf*12)/basis)*100:0; return (
                <tr key={p.id} className="border-t hover:bg-[#fafcfb]" style={{borderColor:"var(--line)"}}>
                  <td className="px-4 py-3 font-medium text-[#22342d]">{p.name||p.address}</td><td className="px-4 py-3">{fmtMoney(Number(p.currentValue)||0)}</td><td className="px-4 py-3">{fmtMoney(debt)}</td><td className="px-4 py-3">{fmtMoney((Number(p.currentValue)||0)-debt)}</td><td className="px-4 py-3">{fmtMoney(Number(p.monthlyRent)||0)}</td><td className={`px-4 py-3 font-semibold ${cf>=0?"text-[#1a6a4f]":"text-[#b4232c]"}`}>{fmtMoney(cf)}</td><td className="px-4 py-3">{propertyYield(p).toFixed(2)}%</td><td className="px-4 py-3">{ny.toFixed(2)}%</td>
                </tr>); })}
              {data.properties.length===0 && <tr><td className="px-4 py-10 text-center text-[#6a7c73]" colSpan={8}>No properties yet.</td></tr>}
            </tbody>
          </table></div>
        </>)}

        {tab === "plan" && <Planner data={data} />}
        {tab === "map" && <MapView properties={data.properties} />}
        {tab === "files" && <FilesView data={data} persist={persist} isDemo={isDemo} exportData={exportData} importData={importData} />}
        {tab === "settings" && (isDemo ? <div className="card p-6"><h1 className="text-2xl font-extrabold text-[#173f31] mb-2">Settings</h1><p className="text-sm text-[#6a7c73]">Sign in to manage your profile, billing and API keys. Demo mode has no account.</p></div> : <SettingsView user={user} />)}
        </main>
      </div>

      {editing && <PropertyModal property={editing} onClose={()=>setEditing(null)} onSave={upsertProperty} onDelete={()=>deleteProperty(editing.id)} />}
      {editingRepair && <RepairModal repair={editingRepair} properties={data.properties} onClose={()=>setEditingRepair(null)} onSave={upsertRepair} onDelete={()=>deleteRepair(editingRepair.id)} />}
    </div>
  );
}

function Stat({label,value,sub,tone}:{label:string;value:string;sub:string;tone?:'good'|'warn'|'bad'}) {
  const toneCls = tone==="good"?"text-[#1a6a4f]":tone==="warn"?"text-[#9a6700]":tone==="bad"?"text-[#b4232c]":"text-[#173f31]";
  return <div className="card p-5"><div className="text-sm text-[#6a7c73] mb-1">{label}</div><div className={`text-2xl sm:text-3xl font-extrabold tracking-tight ${toneCls}`}>{value}</div><div className="text-sm text-[#6a7c73] mt-2">{sub}</div></div>;
}
function MiniStat({label,value,sub}:{label:string;value:string;sub?:string}) {
  return <div className="card p-4 sm:p-5"><div className="text-xs font-semibold uppercase tracking-wide text-[#7a8a84] mb-1.5">{label}</div><div className="font-bold text-[#173f31] truncate">{value}</div>{sub && <div className="text-sm text-[#6a7c73] mt-1">{sub}</div>}</div>;
}




