"use client";
import { useMemo } from "react";
import { Property } from "@/lib/portfolio";
export function MapView({ properties }: { properties: Property[] }) {
  const groups = useMemo(() => {
    const m = new Map<string, Property[]>();
    for (const p of properties) { const key=(p.postcode||p.address||"Unknown").trim().toUpperCase(); if(!m.has(key)) m.set(key,[]); m.get(key)!.push(p); }
    return Array.from(m.entries()).map(([key, items]) => ({ key, items }));
  }, [properties]);
  function pos(key: string) { let h=0; for(let i=0;i<key.length;i++) h=(h*31+key.charCodeAt(i))>>>0; return { x: 15+(h%70), y: 10+((Math.floor(h/70))%75) }; }
  return (
    <div className="space-y-6">
      <div><h1 className="text-3xl font-extrabold tracking-tight">Map</h1><p className="text-sm text-[#6a7c73]">Approximate locations by postcode/group.</p></div>
      <div className="grid lg:grid-cols-[1fr_320px] gap-6">
        <div className="card p-4"><div className="relative w-full aspect-[4/5] max-h-[640px] rounded-xl bg-[#eef5f2] border overflow-hidden" style={{borderColor:"var(--line)"}}>
          <div className="absolute inset-0" style={{backgroundImage:"radial-gradient(circle at 1px 1px, #d7e6df 1px, transparent 0)", backgroundSize:"24px 24px"}} />
          {groups.map(g=>{ const {x,y}=pos(g.key); return <div key={g.key} className="absolute -translate-x-1/2 -translate-y-1/2" style={{left:`${x}%`,top:`${y}%`}}><div className="h-9 min-w-9 px-2 rounded-full bg-[#1f7a5a] text-white text-xs font-bold flex items-center justify-center shadow-md border-2 border-white">{g.items.length}</div><div className="mt-1 text-[10px] text-[#355248] bg-white/90 px-1.5 py-0.5 rounded whitespace-nowrap border" style={{borderColor:"var(--line)"}}>{g.key.slice(0,10)}</div></div>; })}
          {properties.length===0 && <div className="absolute inset-0 flex items-center justify-center text-[#6a7c73]">Add properties to see them on the map.</div>}
        </div></div>
        <div className="card p-5"><h2 className="font-bold mb-4">Locations</h2><div className="space-y-3 max-h-[560px] overflow-auto pr-1">{groups.map(g=>(<div key={g.key} className="border-b pb-3 last:border-0" style={{borderColor:"var(--line)"}}><div className="font-medium">{g.key}</div><div className="text-sm text-[#6a7c73]">{g.items.length} propert{g.items.length===1?"y":"ies"}</div></div>))}{groups.length===0 && <p className="text-sm text-[#6a7c73]">No locations yet.</p>}</div></div>
      </div>
    </div>
  );
}
