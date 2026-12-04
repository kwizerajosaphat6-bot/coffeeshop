"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { getJson } from "@/lib/client";

const IMGS = [
  "https://images.pexels.com/photos/34261437/pexels-photo-34261437.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
  "https://images.pexels.com/photos/13736394/pexels-photo-13736394.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
  "https://images.pexels.com/photos/29462802/pexels-photo-29462802.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
  "https://images.pexels.com/photos/33975940/pexels-photo-33975940.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
];

export default function AboutPage() {
  const [staff, setStaff] = useState<any[]>([]);
  useEffect(() => { getJson("/api/staff").then(setStaff).catch(() => {}); }, []);

  return (
    <main className="w-full">
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-14 pb-10 text-center">
        <p className="text-xs font-extrabold tracking-[0.2em] text-[#B4652A] uppercase">Our Story</p>
        <h1 className="font-serif text-5xl md:text-6xl font-bold mt-3 leading-tight">Born from a roastery,<br />built like a living room.</h1>
        <p className="text-[#7A6352] mt-5 max-w-2xl mx-auto leading-relaxed">In 2021 Maya Chen started roasting beans in a borrowed garage with a secondhand 5kg roaster and a stubborn idea: that a coffee shop should feel like exhaling. Ember &amp; Oak is that idea, four years and thousands of regulars later.</p>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-2 lg:grid-cols-4 gap-4">
        {IMGS.map((src, i) => <img key={i} src={src} alt="Inside Ember and Oak" className="rounded-3xl h-56 md:h-72 w-full object-cover" />)}
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 grid lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-6 text-[#6B5546] leading-relaxed">
          <h2 className="font-serif text-3xl font-bold text-[#2B1810]">How we work</h2>
          <p>Every bean is roasted in-house in small weekly batches — never more than 14 days from roast to cup. Our Ember Blend (Brazilian base, Colombian middle, Ethiopian top) anchors the espresso bar, while a rotating single-origin takes over the V60 brew bar each month. Current pour: Ethiopian Yirgacheffe — floral, bright, almost tea-like.</p>
          <p>The bakery runs on a 6am start. Elena laminates croissant dough over three days; muffins and banana espresso bread come out of the oven before the first espresso shot is pulled. Brunch is served until 3pm — avocado toast on thick-cut sourdough from our neighbours at Fieldstone Bakery, eggs from Green Valley Dairy.</p>
          <p>We&apos;re a neighbourhood room first: free Wi-Fi, plugs at the long oak table, a book-swap shelf, dogs on the patio, and baristas who will absolutely remember your order. That&apos;s not a policy — it&apos;s just how Jordan runs the bar.</p>
          <div className="grid sm:grid-cols-3 gap-4 pt-2">
            {[["2021", "Founded in a garage roastery"], ["14 days", "Max roast-to-cup window"], ["50 mi", "Sourcing radius for dairy & produce"]].map(([n, s]) => (
              <div key={s} className="bg-white border border-[#EBDFCC] rounded-3xl p-5 text-center"><b className="font-serif text-3xl text-[#8A4B22] block">{n}</b><span className="text-[13px] text-[#8A7260]">{s}</span></div>
            ))}
          </div>
        </div>
        <aside className="space-y-4">
          <div className="bg-[#2B1810] text-white rounded-3xl p-6">
            <h3 className="font-serif text-xl font-bold">Our values</h3>
            <ul className="mt-4 space-y-3.5 text-sm text-[#EADDC8]">
              <li><b className="text-white block">☕ Craft over shortcuts</b>Hand-poured, hand-laminated, never rushed.</li>
              <li><b className="text-white block">🤝 Regulars are neighbours</b>Learn names. Remember orders. Mean it.</li>
              <li><b className="text-white block">🌱 Local &amp; honest</b>Short supply chains, fair prices, no waste bins full of day-old bread — it goes to staff &amp; the food bank.</li>
            </ul>
          </div>
          <div className="bg-[#FFFDF8] border border-[#EBDFCC] rounded-3xl p-6">
            <h3 className="font-serif text-xl font-bold">Visit us</h3>
            <p className="text-sm text-[#7A6352] mt-2 leading-relaxed">128 Maplewood Avenue<br />Portland, OR 97205<br />📞 (503) 555-0147<br />✉️ hello@emberoak.cafe</p>
            <Link href="/reserve" className="inline-block mt-4 px-5 py-2.5 rounded-full bg-[#8A4B22] text-white text-sm font-bold">Book a Table →</Link>
          </div>
        </aside>
      </section>

      <section className="bg-[#FFFDF8] border-t border-[#E8DCC8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
          <p className="text-xs font-extrabold tracking-[0.2em] text-[#B4652A] uppercase">The people</p>
          <h2 className="font-serif text-4xl font-bold mt-2 mb-8">Meet the team behind the bar</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {(staff.length ? staff : [
              { name: "Maya Chen", role: "Owner / Manager" }, { name: "Jordan Rivera", role: "Head Barista" }, { name: "Elena Rossi", role: "Head Baker" },
              { name: "Sam Okafor", role: "Barista" }, { name: "Tom Becker", role: "Shift Lead" }, { name: "Priya Nair", role: "Barista" },
            ]).map((s: any, i: number) => (
              <div key={s.id || i} className="bg-white border border-[#EBDFCC] rounded-3xl p-6 flex gap-4 items-center">
                <span className="w-14 h-14 rounded-full bg-[#8A4B22] text-white grid place-items-center font-serif font-bold text-lg shrink-0">{s.name.split(" ").map((w: string) => w[0]).join("")}</span>
                <div>
                  <b className="block">{s.name}</b>
                  <span className="text-sm text-[#B4652A] font-semibold">{s.role}</span>
                  {s.hireDate && <span className="block text-xs text-[#9A8471] mt-0.5">Since {new Date(s.hireDate).getFullYear()} · {s.status}</span>}
                </div>
              </div>
            ))}
          </div>
          <p className="text-xs text-[#9A8471] mt-4">Team roster is managed live in the Admin Portal → Staff. Want to join us? <Link href="/contact" className="underline font-semibold text-[#8A4B22]">Say hello</Link>.</p>
        </div>
      </section>
    </main>
  );
}
