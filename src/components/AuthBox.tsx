"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export function AuthBox() {
  const r = useRouter();
  const [mode, setMode] = useState<"register"|"login">("register");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const [form, setForm] = useState({ firstName:"", lastName:"", email:"", password:"", propertyCount:"", marketing:false });
  function set<K extends keyof typeof form>(k:K, v:(typeof form)[K]) { setForm(p=>({...p,[k]:v})); }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr(""); setLoading(true);
    try {
      const url = mode === "register" ? "/api/auth/register" : "/api/auth/login";
      const body = mode === "register" ? form : { email: form.email, password: form.password };
      const res = await fetch(url, { method:"POST", headers:{"Content-Type":"application/json"}, body: JSON.stringify(body) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Something went wrong");
      r.push("/app");
    } catch (e:any) { setErr(e.message); } finally { setLoading(false); }
  }

  return (
    <div className="card p-6 sm:p-8 shadow-sm">
      <div className="flex gap-2 mb-6">
        <button onClick={()=>setMode("register")} className={`px-3 py-1.5 rounded-lg text-sm font-semibold ${mode==="register"?"bg-[#eef7f3] text-[#1f7a5a]":"text-[#6a7c73]"}`}>Create account</button>
        <button onClick={()=>setMode("login")} className={`px-3 py-1.5 rounded-lg text-sm font-semibold ${mode==="login"?"bg-[#eef7f3] text-[#1f7a5a]":"text-[#6a7c73]"}`}>Sign in</button>
      </div>
      <h2 className="text-2xl font-extrabold tracking-tight mb-1">{mode==="register"?"Start your free month":"Welcome back"}</h2>
      <p className="text-sm text-[#6a7c73] mb-6">{mode==="register"?"Takes under a minute. No card needed.":"Sign in to your portfolio."}</p>
      <form onSubmit={submit} className="space-y-4">
        {mode==="register" && (
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">First name</label><input className="input" value={form.firstName} onChange={e=>set("firstName",e.target.value)} required /></div>
            <div><label className="label">Surname</label><input className="input" value={form.lastName} onChange={e=>set("lastName",e.target.value)} required /></div>
          </div>
        )}
        <div><label className="label">Email</label><input className="input" type="email" value={form.email} onChange={e=>set("email",e.target.value)} required /></div>
        <div><label className="label">Password</label><input className="input" type="password" minLength={8} value={form.password} onChange={e=>set("password",e.target.value)} required /></div>
        {mode==="register" && (
          <>
            <div>
              <label className="label">How many properties do you own?</label>
              <select className="input" value={form.propertyCount} onChange={e=>set("propertyCount",e.target.value)}>
                <option value="">Choose…</option>
                <option>None yet — planning my first</option>
                <option>1</option>
                <option>2–5</option>
                <option>6–20</option>
                <option>21 or more</option>
              </select>
            </div>
            <label className="flex items-start gap-2 text-sm text-[#556a61]">
              <input type="checkbox" className="mt-1" checked={form.marketing} onChange={e=>set("marketing",e.target.checked)} />
              <span>Send me occasional product updates (optional)</span>
            </label>
          </>
        )}
        {err && <div className="text-sm text-red-700 bg-red-50 border border-red-100 rounded-lg px-3 py-2">{err}</div>}
        <button disabled={loading} className="btn btn-primary w-full py-3">{loading?"Please wait…":mode==="register"?"Create my free tracker":"Sign in"}</button>
      </form>
      <p className="text-xs text-[#6a7c73] mt-4">1 month free. No card. Your portfolio is private to your account.</p>
    </div>
  );
}
