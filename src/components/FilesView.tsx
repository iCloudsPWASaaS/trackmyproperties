"use client";
import { useState } from "react";
import { PortfolioData, DocumentRef, uid } from "@/lib/portfolio";

export function FilesView({ data, persist, isDemo, exportData, importData }: { data: PortfolioData; persist:(d:PortfolioData)=>void; isDemo:boolean; exportData:()=>void; importData:(f:File)=>void }) {
  const [doc, setDoc] = useState<DocumentRef>({ id:"", propertyId:"", type:"Other", name:"", notes:"", createdAt:"" });
  function addDoc(e: React.FormEvent) {
    e.preventDefault();
    if (!doc.name.trim()) return;
    persist({ ...data, documents: [...(data.documents||[]), { ...doc, id: uid(), createdAt: new Date().toISOString() }] });
    setDoc({ id:"", propertyId:"", type:"Other", name:"", notes:"", createdAt:"" });
  }
  function removeDoc(id: string) { persist({ ...data, documents: (data.documents||[]).filter(d=>d.id!==id) }); }
  return (
    <div className="space-y-6">
      <div><h1 className="text-3xl font-extrabold tracking-tight">Files & data</h1><p className="text-sm text-[#6a7c73]">Your records, backups and reports.</p></div>
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card p-5">
          <h2 className="font-bold mb-1">Documents</h2>
          <p className="text-sm text-[#6a7c73] mb-4">Keep references to certificates, invoices and files.</p>
          <form onSubmit={addDoc} className="space-y-3 mb-5">
            <div className="grid grid-cols-2 gap-3">
              <label className="block"><div className="label">Property</div>
                <select className="input" value={doc.propertyId} onChange={e=>setDoc({...doc, propertyId:e.target.value})}>
                  <option value="">All / none</option>
                  {data.properties.map(p=><option key={p.id} value={p.id}>{p.name||p.address}</option>)}
                </select>
              </label>
              <label className="block"><div className="label">Type</div>
                <select className="input" value={doc.type} onChange={e=>setDoc({...doc, type:e.target.value})}>
                  {["Gas certificate","Electrical certificate","Insurance","Tenancy agreement","Invoice","Photo","Other"].map(t=><option key={t}>{t}</option>)}
                </select>
              </label>
            </div>
            <label className="block"><div className="label">Name or reference</div><input className="input" value={doc.name} onChange={e=>setDoc({...doc, name:e.target.value})} required /></label>
            <label className="block"><div className="label">Notes / link</div><input className="input" value={doc.notes||""} onChange={e=>setDoc({...doc, notes:e.target.value})} /></label>
            <button className="btn btn-primary">Add reference</button>
          </form>
          <div className="space-y-2">
            {(data.documents||[]).map(d => { const prop = data.properties.find(p=>p.id===d.propertyId); return (
              <div key={d.id} className="flex items-start justify-between gap-3 border rounded-lg p-3" style={{borderColor:"var(--line)"}}>
                <div><div className="font-medium text-sm">{d.name}</div><div className="text-xs text-[#6a7c73]">{d.type}{prop?` · ${prop.name||prop.address}`:""}{d.notes?` · ${d.notes}`:""}</div></div>
                <button onClick={()=>removeDoc(d.id)} className="text-xs text-red-700 hover:underline">Remove</button>
              </div>); })}
            {(data.documents||[]).length===0 && <p className="text-sm text-[#6a7c73]">No document references yet.</p>}
          </div>
        </div>
        <div className="space-y-6">
          <div className="card p-5">
            <h2 className="font-bold mb-1">Backups</h2>
            <p className="text-sm text-[#6a7c73] mb-4">Save a copy, or restore a previous backup.</p>
            <div className="flex flex-wrap gap-2">
              <button onClick={exportData} className="btn btn-primary">Download backup</button>
              <label className="btn btn-ghost cursor-pointer">Restore backup<input type="file" accept="application/json" className="hidden" onChange={e=>{const f=e.target.files?.[0]; if(f) importData(f);}} /></label>
            </div>
            {isDemo && <p className="text-xs text-amber-800 bg-amber-50 border border-amber-100 rounded-lg px-3 py-2 mt-4">Demo mode: changes are not saved to an account.</p>}
          </div>
          <div className="card p-5">
            <h2 className="font-bold mb-1">Reports</h2>
            <p className="text-sm text-[#6a7c73] mb-4">Print this page to PDF for a simple report.</p>
            <button onClick={()=>window.print()} className="btn btn-ghost">Print / Save PDF</button>
          </div>
          <div className="card p-5">
            <h2 className="font-bold mb-1">Subscription</h2>
            <p className="text-sm text-[#6a7c73]">Founding member plan: <span className="font-semibold text-[#173f31]">£4.99/month for life</span> after a 1-month free trial. Stripe billing can be connected in production.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
