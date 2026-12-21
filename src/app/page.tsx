import Link from "next/link";
import { AuthBox } from "@/components/AuthBox";

const features = [
  { icon: "⏰", title: "Compliance autopilot", desc: "Gas safety, EICR, legionella, smoke alarms, EPC, insurance and landlord registration — flagged 30, 14 and 7 days before they expire.", replaces: "calendar reminders and guesswork" },
  { icon: "£", title: "Real monthly cashflow", desc: "Rent minus mortgage, costs and repairs, for each property and the whole portfolio. See the number that actually lands in your account.", replaces: "the spreadsheet you dread updating" },
  { icon: "↗", title: "Performance league table", desc: "Gross and net yield, ROI, equity and repair spend ranked side by side — so you know which property to keep, fix or sell.", replaces: "an afternoon with a calculator" },
  { icon: "⇄", title: "Growth planner", desc: "Test a refinance, a sale or your next purchase before you commit. See the cash released and the new monthly position instantly.", replaces: "back-of-envelope maths" },
  { icon: "🔧", title: "Repairs log", desc: "Every job with contractor, cost, priority and paid status — plus what you've spent this year for your tax return.", replaces: "a shoebox of invoices" },
  { icon: "⎙", title: "One-tap reports", desc: "Printable compliance reports for one property or the whole portfolio — ready for your agent, lender or accountant.", replaces: "hours of copy and paste" },
];

export default function Home() {
  return (
    <main>
      {/*
      <div className="bg-[#173f31] text-white text-sm">
        <div className="section py-2 flex items-center justify-between gap-4">
          <p><span className="font-semibold">Founding offer</span> <span className="text-white/80">First 100 landlords: £12.99 <span className="font-bold text-[#bfe8d7]">£4.99/month for life</span>, any number of properties</span></p>
          <a href="#lp-offer" className="text-[#bfe8d7] font-medium hover:underline whitespace-nowrap">See offer →</a>
        </div>
      </div>
      */}

      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b" style={{borderColor:"var(--line)"}}>
        <div className="section h-16 flex items-center justify-between gap-4">
          <a href="#top" className="flex items-center gap-2 font-extrabold text-lg tracking-tight text-[#173f31]">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#1f7a5a] text-white text-sm">T</span>
            TrackMyProperties
          </a>
          <nav className="hidden md:flex items-center gap-6 text-sm text-[#3f5a4f]">
            <a href="#lp-how" className="hover:text-[#173f31]">How it works</a>
            <a href="#lp-demo" className="hover:text-[#173f31]">Demo</a>
            {/* <a href="#lp-offer" className="hover:text-[#173f31]">Pricing</a> */}
            <a href="#lp-faq" className="hover:text-[#173f31]">FAQ</a>
            <a href="#lp-contact" className="hover:text-[#173f31]">Contact</a>
          </nav>
          <div className="flex items-center gap-2">
            <a href="#auth" className="btn btn-ghost">Sign in</a>
            <a href="#auth" className="btn btn-primary">Start free</a>
          </div>
        </div>
      </header>

      <section id="top" className="bg-[linear-gradient(180deg,#eef7f3_0%,#f6f8f7_100%)]">
        <div className="section py-16 lg:py-24 grid lg:grid-cols-2 gap-12 items-start">
          <div>
            <p className="text-sm font-semibold tracking-wide uppercase text-[#1f7a5a] mb-4">For UK buy-to-let landlords</p>
            <h1 className="text-4xl sm:text-5xl font-extrabold leading-[1.1] tracking-tight text-[#12211a]">
              Never miss a certificate again. <span className="text-[#1f7a5a] italic">Know exactly what every property makes.</span>
            </h1>
            <p className="mt-6 text-lg text-[#4f655b] max-w-xl">
              Stop running your portfolio from a spreadsheet, a calendar and your memory. TrackMyProperties gives you every rent, mortgage, cost and compliance date in one private app on your phone — and flags anything due in the next 30 days.
            </p>
            <ul className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-[#2f463d]">
              {["1 month free","No card needed","£4.99/month for life — first 100 only","First property in 2 minutes","Export your data any time"].map(t => (
                <li key={t} className="flex gap-2"><span className="text-[#1f7a5a] font-bold">✓</span><span>{t}</span></li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#auth" className="btn btn-primary px-6 py-3 text-base">Create my free tracker →</a>
              <Link href="/app?demo=10" className="btn btn-ghost px-6 py-3 text-base">Try a demo first — no email</Link>
            </div>
          </div>
          <div id="auth">
            <AuthBox />
          </div>
        </div>
      </section>

      <section className="section py-16">
        <div className="card p-8 lg:p-10 grid lg:grid-cols-[1fr_280px] gap-8 items-center bg-[#fbfdfc]">
          <div>
            <p className="text-sm font-semibold text-[#1f7a5a] mb-2">Why I built this</p>
            <h2 className="text-3xl font-extrabold tracking-tight mb-4">Built by a landlord's family, not a software company</h2>
            <p className="text-[#4f655b] mb-3">I'm Vlad. I'm an engineer by trade, and I've seen up close how much of being a landlord is chasing dates: gas checks, electrical reports, mortgage deals coming to an end. It was all in spreadsheets, emails and memory.</p>
            <p className="text-[#4f655b] mb-5">So I built the tool I wanted: one place that shows what every property really makes and warns you before anything runs out. I use it myself, and every feature request reaches me directly.</p>
            <p className="font-medium text-[#173f31]">— Vlad, founder of TrackMyProperties</p>
          </div>
          {/* <div className="flex lg:justify-end">
            <a href="#lp-offer" className="btn btn-primary">Claim my founding place →</a>
          </div> */}
        </div>
      </section>

      <section className="bg-white border-y" style={{borderColor:"var(--line)"}}>
        <div className="section py-16">
          <h2 className="text-3xl font-extrabold tracking-tight mb-8">Sound familiar?</h2>
          <div className="grid md:grid-cols-2 gap-6">
            {[
              ["“When does the gas cert run out?”", "You dig through emails and paper folders — and hope you didn't miss one."],
              ["“Am I actually making money?”", "Rent comes in, but after the mortgage, repairs and fees you're not sure what's left."],
              ["“Which property is dragging me down?”", "Without yield and ROI side by side, the weak ones hide behind the good ones."],
              ["“Can I afford the next one?”", "Refinancing or buying again feels like guesswork until you see the numbers."],
            ].map(([q,a]) => (
              <div key={q} className="card p-6">
                <p className="font-bold text-lg mb-2">{q}</p>
                <p className="text-[#556a61]">{a}</p>
              </div>
            ))}
          </div>
          <p className="mt-8 text-[#556a61] max-w-3xl">A missed certificate isn't an admin slip — it's a legal problem and a risk to your insurance. You shouldn't need a spreadsheet degree to stay on top of it.</p>
        </div>
      </section>

      <section className="section py-16">
        <p className="text-sm font-semibold text-[#1f7a5a] mb-2">Everything you get</p>
        <h2 className="text-3xl font-extrabold tracking-tight mb-8">One app replaces your spreadsheet, your reminders and your paper folder</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map(f => (
            <div key={f.title} className="card p-6">
              <div className="h-10 w-10 rounded-xl bg-[#eef7f3] text-[#1f7a5a] flex items-center justify-center text-lg font-bold mb-4">{f.icon}</div>
              <h3 className="font-bold text-lg mb-2">{f.title}</h3>
              <p className="text-sm text-[#556a61] mb-4">{f.desc}</p>
              <p className="text-xs text-[#6a7c73]"><span className="font-semibold">Replaces:</span> {f.replaces}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="lp-how" className="bg-[#173f31] text-white">
        <div className="section py-16">
          <h2 className="text-3xl font-extrabold tracking-tight mb-10">Up and running before your coffee goes cold</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              ["1","Create your free account","Name, email, password. Confirm your email and you're in."],
              ["2","Add your properties","Address, rent, mortgage and certificate dates. About two minutes each."],
              ["3","Relax — it watches the dates for you","Your dashboard shows what's due, what you earn and what to do next."],
            ].map(([n,t,d]) => (
              <div key={n}>
                <div className="h-9 w-9 rounded-full bg-[#2f8f70] flex items-center justify-center font-bold mb-4">{n}</div>
                <h3 className="font-bold text-lg mb-2">{t}</h3>
                <p className="text-white/75">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="lp-demo" className="section py-16">
        <div className="max-w-3xl">
          <h2 className="text-3xl font-extrabold tracking-tight mb-3">Don't take our word for it — click around</h2>
          <p className="text-[#556a61] mb-8">Open a fully working demo with a made-up portfolio. Edit properties, check compliance, try the planner. No email, no account.</p>
          <div className="grid sm:grid-cols-3 gap-4">
            {[
              ["1","1 property","Just starting out"],
              ["10","10 properties","Growing portfolio"],
              ["100","100 properties","See it at scale"],
            ].map(([n,t,s]) => (
              <Link key={n} href={`/app?demo=${n}`} className="card p-5 hover:border-[#1f7a5a] hover:shadow-sm transition block">
                <div className="text-2xl font-extrabold text-[#1f7a5a] mb-1">{t}</div>
                <div className="text-sm text-[#556a61]">{s}</div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/*
      <section id="lp-offer" className="bg-white border-y" style={{borderColor:"var(--line)"}}>
        <div className="section py-16 grid lg:grid-cols-2 gap-10 items-start">
          <div>
            <p className="text-sm font-semibold text-[#1f7a5a] mb-2">Founding member offer · first 100 landlords only</p>
            <h2 className="text-3xl font-extrabold tracking-tight mb-4">Free for a month. Then <span className="text-[#7a8a84] line-through">£12.99</span> £4.99 a month — locked for life.</h2>
            <p className="text-[#556a61] mb-6">After the first 100 landlords, the price goes up to £8.99 a month, and more for bigger portfolios. Founding members never pay more than £4.99, whether they own one flat or a hundred.</p>
            <ul className="space-y-3">
              {[
                "Compliance autopilot — gas, EICR, legionella, smoke alarms, EPC, insurance and registration, flagged 30/14/7 days before expiry.",
                "Mortgage deal tracker — reminders 6/3/1 months before a fixed rate ends.",
                "Real cashflow, yield and equity per property and across the portfolio.",
                "Repairs log and spend for your tax return.",
                "Growth planner for refinance, sale or next purchase.",
                "Founding bonus: £4.99/month locked for life.",
                "Founding bonus: unlimited properties at the same price, forever.",
                "Founding bonus: every new feature included.",
                "Founding bonus: a direct line to the founder.",
              ].map((t,i) => (
                <li key={i} className="flex gap-3 text-sm"><span className={`mt-0.5 font-bold ${i>=5?"text-[#c58a1a]":"text-[#1f7a5a]"}`}>{i>=5?"★":"✓"}</span><span className="text-[#3f5a4f]">{t}</span></li>
              ))}
            </ul>
          </div>
          <div className="card p-8 bg-[#fbfdfc]">
            <p className="text-sm font-semibold text-[#1f7a5a] mb-2">Founding member</p>
            <div className="text-sm text-[#556a61] mb-1"><span className="font-semibold">1 month free</span> · no card needed</div>
            <div className="flex items-end gap-2 mb-2">
              <span className="text-2xl text-[#8a9a94] line-through">£12.99</span>
              <span className="text-5xl font-extrabold text-[#173f31]">£4.99</span>
              <span className="text-[#556a61] mb-2">/month after your free month</span>
            </div>
            <p className="text-sm text-[#556a61] mb-6">Unlimited properties · locked for life</p>
            <a href="#auth" className="btn btn-primary w-full py-3 text-base">Claim my founding place →</a>
            <p className="text-xs text-[#6a7c73] mt-3 text-center">Takes a minute. We'll only ask for a card when your free month ends.</p>
            <div className="mt-6 border-t pt-5" style={{borderColor:"var(--line)"}}>
              <p className="font-semibold mb-2">The “love it or leave it” promise</p>
              <p className="text-sm text-[#556a61]">Use everything free for 1 month. If it doesn't make your portfolio easier to run, just don't subscribe — you owe nothing and you can export everything you added. And if you ever pay and change your mind within 30 days, email us and we'll refund you in full.</p>
            </div>
          </div>
        </div>
      </section>
      */}

      <section className="section py-16">
        <h2 className="text-3xl font-extrabold tracking-tight mb-8">Zero risk to try it</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[["1 month free","No card needed to start. We'll remind you before your free month ends."],["Your data stays yours","Export everything to a file whenever you like."],["Private by design","Each account can only ever see its own portfolio."],["Works on your phone","Add it to your home screen like an app. Nothing to install."]].map(([t,d])=>(
            <div key={t} className="card p-5"><p className="font-bold mb-2">{t}</p><p className="text-sm text-[#556a61]">{d}</p></div>
          ))}
        </div>
      </section>

      <section id="lp-faq" className="bg-white border-y" style={{borderColor:"var(--line)"}}>
        <div className="section py-16 max-w-4xl">
          <h2 className="text-3xl font-extrabold tracking-tight mb-8">Questions landlords ask</h2>
          <div className="space-y-4">
            {[
              ["What happens after the free month?","We'll email you before your free month ends. If you want to keep going, add a card and you'll pay the founding price of £4.99 a month. If not, do nothing: you won't be charged, and you can export your data first."],
              ["What does “locked for life” mean?","As a founding member, you pay £4.99 a month for as long as you stay subscribed, however many properties you add, even when the price goes up for new landlords. Every new feature is included."],
              ["What if the 100 founding places have gone?","You still get a month free. After that it's £8.99 a month for up to 19 properties, £10.99 for 20–49 and £12.99 for 50 or more."],
              ["Is it only for Scotland?","No. It works for landlords anywhere in the UK. Track whichever certificates and registrations apply to your properties and switch off the ones that don't."],
              ["Who can see my portfolio?","Only you. Your data is stored against your account, and the app only returns your own portfolio."],
              ["Why do I need to confirm my email?","It proves the account is really yours and makes sure password reset emails reach you. (Email confirmation can be enabled in production deployment.)"],
              ["Do I need to download anything?","No. It runs in your browser on phone, tablet or computer. On your phone, use “Add to Home Screen” for one-tap access."],
              ["What if I stop using it?","Export your data as a file at any time. No lock-in."],
            ].map(([q,a])=>(
              <details key={q} className="card p-5 group">
                <summary className="font-semibold cursor-pointer list-none flex items-center justify-between gap-4"><span>{q}</span><span className="text-[#1f7a5a] group-open:rotate-45 transition text-xl leading-none">+</span></summary>
                <p className="mt-3 text-sm text-[#556a61] pr-6">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section id="lp-contact" className="section py-16">
        <div className="card p-8 max-w-3xl">
          <p className="text-sm font-semibold text-[#1f7a5a] mb-2">Contact</p>
          <h2 className="text-3xl font-extrabold tracking-tight mb-3">Questions? Talk to the founder.</h2>
          <p className="text-[#556a61] mb-5">Whether it's a question before you sign up, a feature you'd like, or help with your account, email me and I'll reply personally — usually within one working day.</p>
          <a href="mailto:hello@trackmyproperties.co.uk" className="text-[#1f7a5a] font-semibold underline">hello@trackmyproperties.co.uk</a>
        </div>
      </section>

      <section className="bg-[#eef7f3] border-t" style={{borderColor:"var(--line)"}}>
        <div className="section py-14 text-center">
          <h2 className="text-3xl font-extrabold tracking-tight mb-3">Your next certificate is already counting down.</h2>
          <p className="text-[#556a61] mb-6">Claim one of the first 100 founding places and let it watch the dates for you.</p>
          <a href="#auth" className="btn btn-primary px-6 py-3">Claim my founding place →</a>
          <p className="text-xs text-[#6a7c73] mt-3">1 month free · No card · £4.99/month locked for life</p>
        </div>
      </section>

      <footer className="border-t bg-white" style={{borderColor:"var(--line)"}}>
        <div className="section py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-[#6a7c73]">
          <p>© TrackMyProperties</p>
          <div className="flex gap-4">
            <Link href="/app?demo=10">Demo</Link>
            <a href="#lp-contact">Contact</a>
            <a href="#auth">Sign in</a>
          </div>
        </div>
      </footer>
    </main>
  );
}
