"use client";
import { useState } from "react";
import { Property, Repair, Mortgage, emptyCompliance, uid, fmtMoney } from "@/lib/portfolio";

export function PropertyModal({ property, onClose, onSave, onDelete }: { property: Property; onClose:()=>void; onSave:(p:Property)=>void; onDelete:()=>void }) {
  const [p, setP] = useState<Property>({ ...property, compliance: { ...emptyCompliance(), ...(property.compliance||{}) }, mortgages: property.mortgages||[] });
  const [tab, setTab] = useState<"details"|"tenancy"|"money"|"mortgages"|"compliance"|"notes">("details");
  function set<K extends keyof Property>(k:K,v:Property[K]){ setP(prev=>({...prev,[k]:v})); }
  function setC<K extends keyof Property["compliance"]>(k:K,v:Property["compliance"][K]){ setP(prev=>({...prev, compliance:{...prev.compliance,[k]:v}})); }
  function addMortgage(){ setP(prev=>({...prev, mortgages:[...prev.mortgages, {id:uid(), lender:"", balance:0, monthlyPayment:0, rate:0, dealEnd:"", notes:""}]})); }
  function updMortgage(id:string, patch: Partial<Mortgage>){ setP(prev=>({...prev, mortgages: prev.mortgages.map(m=>m.id===id?{...m,...patch}:m)})); }
  function delMortgage(id:string){ setP(prev=>({...prev, mortgages: prev.mortgages.filter(m=>m.id!==id)})); }
  const tabs = ["details","tenancy","money","mortgages","compliance","notes"] as const;
  return (
    <Modal title={p.name || "Add property"} onClose={onClose}>
      <div className="flex gap-1 overflow-x-auto mb-5 pb-1">
        {tabs.map(t=><button key={t} onClick={()=>setTab(t)} className={`px-3 py-2 rounded-lg text-sm font-medium capitalize ${tab===t?"bg-[#eef7f3] text-[#1f7a5a]":"text-[#6a7c73] hover:bg-gray-50"}`}>{t}</button>)}
      </div>
      <div className="space-y-4">
        {tab==="details" && (<>
          <Field label="Property name"><input className="input" value={p.name} onChange={e=>set("name",e.target.value)} /></Field>
          <Field label="Address"><input className="input" value={p.address} onChange={e=>set("address",e.target.value)} /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Postcode"><input className="input" value={p.postcode} onChange={e=>set("postcode",e.target.value)} /></Field>
            <Field label="Bedrooms"><input className="input" type="number" value={p.bedrooms||""} onChange={e=>set("bedrooms",Number(e.target.value))} /></Field>
            <Field label="Floor area (sq m)"><input className="input" type="number" value={p.floorArea||""} onChange={e=>set("floorArea",Number(e.target.value))} /></Field>
            <Field label="EPC rating"><input className="input" value={p.epc} onChange={e=>set("epc",e.target.value)} /></Field>
          </div>
        </>)}
        {tab==="tenancy" && (<>
          <Field label="Status"><select className="input" value={p.status} onChange={e=>set("status",e.target.value as any)}>{["Occupied","Vacant","Marketing","Works planned"].map(s=><option key={s}>{s}</option>)}</select></Field>
          <Field label="Tenant"><input className="input" value={p.tenant} onChange={e=>set("tenant",e.target.value)} /></Field>
          <Field label="Tenant contact"><input className="input" value={p.tenantContact} onChange={e=>set("tenantContact",e.target.value)} /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Tenancy start"><input className="input" type="date" value={p.tenancyStart} onChange={e=>set("tenancyStart",e.target.value)} /></Field>
            <Field label="Monthly rent (£)"><input className="input" type="number" value={p.monthlyRent||""} onChange={e=>set("monthlyRent",Number(e.target.value))} /></Field>
          </div>
        </>)}
        {tab==="money" && (<>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Price paid (£)"><input className="input" type="number" value={p.pricePaid||""} onChange={e=>set("pricePaid",Number(e.target.value))} /></Field>
            <Field label="Date bought"><input className="input" type="date" value={p.dateBought} onChange={e=>set("dateBought",e.target.value)} /></Field>
            <Field label="Current value (£)"><input className="input" type="number" value={p.currentValue||""} onChange={e=>set("currentValue",Number(e.target.value))} /></Field>
            <Field label="Running costs / month (£)"><input className="input" type="number" value={p.runningCosts||""} onChange={e=>set("runningCosts",Number(e.target.value))} /></Field>
          </div>
          <p className="text-xs text-[#6a7c73]">Running costs are monthly non-mortgage costs (insurance, service charge, letting fees, etc.).</p>
        </>)}
        {tab==="mortgages" && (<>
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm text-[#556a61]">Add each mortgage/loan. Set the deal end date to get 6/3/1 month reminders.</p>
            <button type="button" onClick={addMortgage} className="btn btn-ghost">+ Add mortgage</button>
          </div>
          {p.mortgages.map((m, idx)=>(
            <div key={m.id} className="border rounded-xl p-4 space-y-3" style={{borderColor:"var(--line)"}}>
              <div className="flex items-center justify-between"><div className="font-semibold text-sm">Mortgage {idx+1}</div><button type="button" onClick={()=>delMortgage(m.id)} className="text-xs text-red-700 hover:underline">Remove</button></div>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Lender"><input className="input" value={m.lender} onChange={e=>updMortgage(m.id,{lender:e.target.value})} /></Field>
                <Field label="Balance (£)"><input className="input" type="number" value={m.balance||""} onChange={e=>updMortgage(m.id,{balance:Number(e.target.value)})} /></Field>
                <Field label="Monthly payment (£)"><input className="input" type="number" value={m.monthlyPayment||""} onChange={e=>updMortgage(m.id,{monthlyPayment:Number(e.target.value)})} /></Field>
                <Field label="Rate (%)"><input className="input" type="number" step="0.01" value={m.rate||""} onChange={e=>updMortgage(m.id,{rate:Number(e.target.value)})} /></Field>
                <Field label="Deal end date"><input className="input" type="date" value={m.dealEnd} onChange={e=>updMortgage(m.id,{dealEnd:e.target.value})} /></Field>
              </div>
            </div>
          ))}
          {p.mortgages.length===0 && <div className="text-sm text-[#6a7c73] border rounded-xl p-4" style={{borderColor:"var(--line)"}}>
            <p className="mb-3">No mortgages added. You can optionally enter simple totals instead.</p>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Total owed (£)"><input className="input" type="number" value={p.totalOwed||""} onChange={e=>set("totalOwed",Number(e.target.value))} /></Field>
              <Field label="Total monthly payment (£)"><input className="input" type="number" value={p.totalMonthlyPayment||""} onChange={e=>set("totalMonthlyPayment",Number(e.target.value))} /></Field>
            </div>
          </div>}
          <Field label="Mortgage notes"><textarea className="input min-h-[80px]" value={p.mortgageNotes} onChange={e=>set("mortgageNotes",e.target.value)} /></Field>
        </>)}
        {tab==="compliance" && (<>
          <p className="text-sm text-[#556a61]">Expiry dates for each certificate. Untick any that don't apply.</p>
          {[
            ["Insurance expiry","insuranceExpiry","insuranceCounted"],
            ["Gas safety expiry","gasExpiry","gasCounted"],
            ["Electrical (EICR) expiry","electricalExpiry","electricalCounted"],
            ["Legionella expiry","legionellaExpiry","legionellaCounted"],
            ["Smoke alarms expiry","smokeAlarmsExpiry","smokeAlarmsCounted"],
            ["Landlord registration expiry","landlordRegExpiry","landlordRegCounted"],
          ].map(([label, dateKey, countedKey]) => (
            <div key={dateKey} className="grid grid-cols-[1fr_auto] gap-3 items-end border rounded-xl p-3" style={{borderColor:"var(--line)"}}>
              <Field label={label}><input className="input" type="date" value={(p.compliance as any)[dateKey]||""} onChange={e=>setC(dateKey as any, e.target.value)} /></Field>
              <label className="flex items-center gap-2 text-sm pb-2"><input type="checkbox" checked={!!(p.compliance as any)[countedKey]} onChange={e=>setC(countedKey as any, e.target.checked)} />Count</label>
            </div>
          ))}
          <div className="grid grid-cols-2 gap-3">
            <Field label="Insurance details"><input className="input" value={p.compliance.insuranceDetails||""} onChange={e=>setC("insuranceDetails",e.target.value)} /></Field>
            <Field label="Boiler notes"><input className="input" value={p.compliance.boilerNotes||""} onChange={e=>setC("boilerNotes",e.target.value)} /></Field>
          </div>
        </>)}
        {tab==="notes" && (<Field label="Notes"><textarea className="input min-h-[160px]" value={p.notes} onChange={e=>set("notes",e.target.value)} /></Field>)}
      </div>
      <div className="flex items-center justify-between gap-3 mt-6 pt-5 border-t" style={{borderColor:"var(--line)"}}>
        <button type="button" onClick={onDelete} className="text-sm text-red-700 hover:underline">Delete</button>
        <div className="flex gap-2"><button type="button" onClick={onClose} className="btn btn-ghost">Cancel</button><button type="button" onClick={()=>onSave(p)} className="btn btn-primary">Save property</button></div>
      </div>
    </Modal>
  );
}

export function RepairModal({ repair, properties, onClose, onSave, onDelete }: { repair: Repair; properties: Property[]; onClose:()=>void; onSave:(r:Repair)=>void; onDelete:()=>void }) {
  const [r, setR] = useState<Repair>({...repair});
  function set<K extends keyof Repair>(k:K,v:Repair[K]){ setR(p=>({...p,[k]:v})); }
  return (
    <Modal title={r.issue ? "Edit repair" : "Add repair"} onClose={onClose}>
      <div className="space-y-4">
        <Field label="Property"><select className="input" value={r.propertyId} onChange={e=>set("propertyId",e.target.value)}><option value="">Select property</option>{properties.map(p=><option key={p.id} value={p.id}>{p.name||p.address}</option>)}</select></Field>
        <Field label="Issue"><input className="input" value={r.issue} onChange={e=>set("issue",e.target.value)} /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Category"><select className="input" value={r.category} onChange={e=>set("category",e.target.value)}>{["Boiler","Plumbing","Electrical","Appliance","Damp","Roof","Flooring","Decoration","Other"].map(x=><option key={x}>{x}</option>)}</select></Field>
          <Field label="Status"><select className="input" value={r.status} onChange={e=>set("status",e.target.value)}>{["Reported","Quoted","Approved","Booked","In progress","Completed","Cancelled"].map(x=><option key={x}>{x}</option>)}</select></Field>
          <Field label="Priority"><select className="input" value={r.priority} onChange={e=>set("priority",e.target.value)}>{["Low","Normal","Urgent","Emergency"].map(x=><option key={x}>{x}</option>)}</select></Field>
          <Field label="Cost (£)"><input className="input" type="number" value={r.cost||""} onChange={e=>set("cost",Number(e.target.value))} /></Field>
          <Field label="Treatment"><select className="input" value={r.treatment} onChange={e=>set("treatment",e.target.value as any)}><option>P&L expense</option><option>Capitalised improvement</option></select></Field>
          <Field label="Paid"><select className="input" value={r.paid?"yes":"no"} onChange={e=>set("paid",e.target.value==="yes")}><option value="no">No</option><option value="yes">Yes</option></select></Field>
          <Field label="Reported date"><input className="input" type="date" value={r.reportedDate} onChange={e=>set("reportedDate",e.target.value)} /></Field>
          <Field label="Completed date"><input className="input" type="date" value={r.completedDate} onChange={e=>set("completedDate",e.target.value)} /></Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Contractor"><input className="input" value={r.contractor} onChange={e=>set("contractor",e.target.value)} /></Field>
          <Field label="Invoice/reference"><input className="input" value={r.invoiceRef} onChange={e=>set("invoiceRef",e.target.value)} /></Field>
        </div>
        <Field label="Notes"><textarea className="input min-h-[90px]" value={r.notes} onChange={e=>set("notes",e.target.value)} /></Field>
      </div>
      <div className="flex items-center justify-between gap-3 mt-6 pt-5 border-t" style={{borderColor:"var(--line)"}}>
        <button type="button" onClick={onDelete} className="text-sm text-red-700 hover:underline">Delete</button>
        <div className="flex gap-2"><button type="button" onClick={onClose} className="btn btn-ghost">Cancel</button><button type="button" onClick={()=>onSave(r)} className="btn btn-primary">Save repair</button></div>
      </div>
    </Modal>
  );
}

function Modal({ title, onClose, children }: { title:string; onClose:()=>void; children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-50 bg-black/30 flex items-end sm:items-center justify-center p-0 sm:p-6" onMouseDown={(e)=>{ if(e.target===e.currentTarget) onClose(); }}>
      <div className="bg-white w-full sm:max-w-3xl max-h-[92vh] overflow-auto rounded-t-2xl sm:rounded-2xl border shadow-xl" style={{borderColor:"var(--line)"}}>
        <div className="sticky top-0 bg-white/95 backdrop-blur border-b px-5 py-4 flex items-center justify-between gap-4" style={{borderColor:"var(--line)"}}>
          <h2 className="text-xl font-extrabold tracking-tight">{title}</h2>
          <button onClick={onClose} className="h-9 w-9 rounded-lg border text-[#556a61]" style={{borderColor:"var(--line)"}}>×</button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}
function Field({ label, children }: { label:string; children: React.ReactNode }) { return <label className="block"><div className="label">{label}</div>{children}</label>; }
