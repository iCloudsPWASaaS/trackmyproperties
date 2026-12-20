"use client";
import { useEffect, useState } from "react";

type Profile = { first_name:string; last_name:string; email:string; plan:string; plan_status:string; billing_email:string|null; created_at:string };
type KeyRow = { id:number; name:string; key_prefix:string; last4:string; created_at:string; last_used_at:string|null };

export function SettingsView({ user }: { user: any }) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [keys, setKeys] = useState<KeyRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [newKey, setNewKey] = useState<string | null>(null);
  const [keyName, setKeyName] = useState("My API key");

  async function load() {
    setLoading(true);
    const r = await fetch("/api/account");
    if (r.ok) { const d = await r.json(); setProfile(d.profile); setKeys(d.keys||[]); }
    setLoading(false);
  }
  useEffect(()=>{ load(); }, []);

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault(); if(!profile) return; setSaving(true); setMsg("");
    const r = await fetch("/api/account", { method:"PUT", headers:{"Content-Type":"application/json"}, body: JSON.stringify({ firstName: profile.first_name, lastName: profile.last_name, billingEmail: profile.billing_email||"" }) });
    setMsg(r.ok ? "Profile saved." : "Save failed."); setSaving(false);
  }
  async function createKey() {
    setMsg(""); setNewKey(null);
    const r = await fetch("/api/account/keys", { method:"POST", headers:{"Content-Type":"application/json"}, body: JSON.stringify({ name: keyName }) });
    const d = await r.json();
    if (r.ok) { setNewKey(d.key.raw); setKeys(k=>[d.key, ...k]); setKeyName("My API key"); }
    else setMsg(d.error || "Could not create key.");
  }
  async function revokeKey(id:number) {
    if(!confirm("Revoke this API key? Apps using it will stop working.")) return;
    await fetch("/api/account/keys", { method:"DELETE", headers:{"Content-Type":"application/json"}, body: JSON.stringify({ id }) });
    setKeys(k=>k.filter(x=>x.id!==id));
  }
  function copy(v:string){ navigator.clipboard.writeText(v); setMsg("Copied to clipboard."); setTimeout(()=>setMsg(""),1500); }

  if (loading) return <div className="text-[#6a7c73]">Loading settings...</div>;
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#12211a]">Settings</h1>
        <p className="text-sm text-[#6a7c73] mt-1">Profile, subscription and API access.</p>
      </div>
      {msg && <div className="text-sm text-[#1a6a4f] bg-[#eef7f3] border border-[#d7e8e1] rounded-lg px-3 py-2">{msg}</div>}

      <div className="grid xl:grid-cols-2 gap-6">
        <div className="card p-5">
          <h2 className="font-bold text-lg text-[#173f31] mb-1">Profile</h2>
          <p className="text-sm text-[#6a7c73] mb-4">Your account details.</p>
          {profile && <form onSubmit={saveProfile} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <label className="block"><div className="label">First name</div><input className="input" value={profile.first_name} onChange={e=>setProfile({...profile, first_name:e.target.value})} /></label>
              <label className="block"><div className="label">Last name</div><input className="input" value={profile.last_name} onChange={e=>setProfile({...profile, last_name:e.target.value})} /></label>
            </div>
            <label className="block"><div className="label">Email</div><input className="input bg-[#f7faf9] text-[#6a7c73]" value={profile.email} disabled /></label>
            <label className="block"><div className="label">Billing email</div><input className="input" type="email" value={profile.billing_email||""} onChange={e=>setProfile({...profile, billing_email:e.target.value})} placeholder="Same as account email" /></label>
            <button className="btn btn-primary" disabled={saving}>{saving?"Saving...":"Save profile"}</button>
          </form>}
        </div>

        <div className="card p-5">
          <div className="flex items-start justify-between gap-3 mb-4">
            <div><h2 className="font-bold text-lg text-[#173f31] mb-1">Plan & billing</h2><p className="text-sm text-[#6a7c73]">Manage your subscription.</p></div>
            <span className="pill pill-ok capitalize">{profile?.plan_status || "trialing"}</span>
          </div>
          <div className="rounded-xl border p-4 bg-[#fbfdfc]" style={{borderColor:"var(--line)"}}>
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <div>
                <div className="font-bold text-[#173f31]">Founding member</div>
                <div className="text-sm text-[#6a7c73]">Unlimited properties · all features</div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-extrabold text-[#173f31]">£4.99<span className="text-sm font-medium text-[#6a7c73]">/mo</span></div>
                <div className="text-xs text-[#6a7c73]">after 1 month free</div>
              </div>
            </div>
            <ul className="mt-4 space-y-2 text-sm text-[#3f5a4f]">
              {["Unlimited properties","Compliance reminders","Cashflow & performance","Repairs & reports","API access"].map(x=><li key={x} className="flex gap-2"><span className="text-[#1f7a5a]">✓</span>{x}</li>)}
            </ul>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <a href="mailto:hello@trackmyproperties.co.uk?subject=Billing%20-%20TrackMyProperties" className="btn btn-primary">Manage billing</a>
            <a href="https://trackmyproperties.co.uk/#lp-offer" target="_blank" className="btn btn-ghost">View plan details</a>
          </div>
          <p className="text-xs text-[#6a7c73] mt-3">Billing portal/Stripe checkout can be connected in production. For now contact support for plan changes.</p>
        </div>
      </div>

      <div className="card p-5">
        <div className="flex items-start justify-between gap-4 flex-wrap mb-4">
          <div>
            <h2 className="font-bold text-lg text-[#173f31] mb-1">API keys</h2>
            <p className="text-sm text-[#6a7c73]">Use an API key to manage your portfolio from scripts or integrations. Keep keys secret.</p>
          </div>
        </div>

        {newKey && (
          <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-4">
            <div className="font-semibold text-amber-900 mb-1">Copy your new API key now</div>
            <p className="text-sm text-amber-800 mb-3">This key will only be shown once.</p>
            <div className="flex gap-2">
              <input className="input font-mono text-xs" readOnly value={newKey} />
              <button onClick={()=>copy(newKey)} className="btn btn-ghost shrink-0">Copy</button>
            </div>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-2 mb-5">
          <input className="input sm:max-w-xs" value={keyName} onChange={e=>setKeyName(e.target.value)} placeholder="Key name" />
          <button onClick={createKey} className="btn btn-primary">Create API key</button>
        </div>

        <div className="overflow-auto -mx-1 mb-5">
          <table className="min-w-full text-sm">
            <thead className="bg-[#f7faf9] text-[#556a61]"><tr>{["Name","Key","Created","Last used",""].map(h=><th key={h} className="text-left px-3 py-2.5 font-semibold">{h}</th>)}</tr></thead>
            <tbody>
              {keys.map(k=>(<tr key={k.id} className="border-t" style={{borderColor:"var(--line)"}}>
                <td className="px-3 py-3 font-medium text-[#22342d]">{k.name}</td>
                <td className="px-3 py-3 font-mono text-xs text-[#556a61]">{k.key_prefix}...{k.last4}</td>
                <td className="px-3 py-3 text-[#6a7c73]">{new Date(k.created_at).toLocaleDateString("en-GB")}</td>
                <td className="px-3 py-3 text-[#6a7c73]">{k.last_used_at ? new Date(k.last_used_at).toLocaleDateString("en-GB") : "Never"}</td>
                <td className="px-3 py-3 text-right"><button onClick={()=>revokeKey(k.id)} className="text-red-700 hover:underline text-xs">Revoke</button></td>
              </tr>))}
              {keys.length===0 && <tr><td colSpan={5} className="px-3 py-8 text-center text-[#6a7c73]">No API keys yet.</td></tr>}
            </tbody>
          </table>
        </div>

        <div className="rounded-xl bg-[#f7faf9] border p-4" style={{borderColor:"var(--line)"}}>
          <div className="font-semibold text-[#173f31] mb-2">API quick start</div>
          <p className="text-sm text-[#556a61] mb-3">Authenticate with <code className="bg-white px-1.5 py-0.5 rounded border">Authorization: Bearer YOUR_API_KEY</code>.</p>
          <pre className="text-xs overflow-auto bg-white border rounded-lg p-3 text-[#334a41]" style={{borderColor:"var(--line)"}}>{`GET    /api/v1/portfolio          # full portfolio
GET    /api/v1/properties         # list properties
POST   /api/v1/properties         # create property (JSON body)
GET    /api/v1/properties/:id     # get property
PUT    /api/v1/properties/:id     # update property
DELETE /api/v1/properties/:id     # delete property
GET    /api/v1/repairs            # list repairs
POST   /api/v1/repairs            # create repair`}</pre>
          <p className="text-xs text-[#6a7c73] mt-3">Example: <code>curl -H "Authorization: Bearer YOUR_KEY" {typeof window!=="undefined"?window.location.origin:""}/api/v1/properties</code></p>
        </div>
      </div>
    </div>
  );
}
