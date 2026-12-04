import Link from "next/link";

const highlights = [
  { name: "Ember Blend Espresso", detail: "Chocolate, toasted almond, orange · double shot", price: "$3.75", image: "https://images.pexels.com/photos/312418/pexels-photo-312418.jpeg?auto=compress&cs=tinysrgb&w=900" },
  { name: "Honey Lavender Latte", detail: "House-made honey syrup, a hint of lavender", price: "$5.25", image: "https://images.pexels.com/photos/302899/pexels-photo-302899.jpeg?auto=compress&cs=tinysrgb&w=900" },
  { name: "Butter Croissant", detail: "Three-day laminated dough, baked every morning", price: "$4.00", image: "https://images.pexels.com/photos/2135/food-france-morning-breakfast.jpg?auto=compress&cs=tinysrgb&w=900" },
];

export default function HomePage() {
  return (
    <main>
      <section className="hero">
        <div className="hero-inner">
          <span className="eyebrow">A neighbourhood coffee house · Portland, Oregon</span>
          <h1>Make room<br />for a slower<br />kind of morning.</h1>
          <p>Small-batch roasted coffee, warm pastries and a table that feels like yours. Come in, stay awhile.</p>
          <div className="flex flex-wrap gap-3 mt-7">
            <Link href="/menu" className="button-primary">Explore the menu →</Link>
            <Link href="/reserve" className="button-secondary">Book a table</Link>
          </div>
        </div>
      </section>

      <section className="section container">
        <div className="section-heading">
          <span className="eyebrow">From our counter</span>
          <h2>Made with care.<br />Served with a smile.</h2>
          <p>Beans roasted in-house, pastries out of the oven before sunrise, and plenty of good things in between.</p>
        </div>
        <div className="grid md:grid-cols-3 gap-5">
          {highlights.map((item) => (
            <article key={item.name} className="coffee-card">
              <img src={item.image} alt={item.name} />
              <div className="coffee-card-body">
                <h3>{item.name}</h3>
                <p>{item.detail}</p>
                <div className="coffee-card-foot"><span>{item.price}</span><Link href="/menu" className="text-sm underline">Order now</Link></div>
              </div>
            </article>
          ))}
        </div>
        <div className="text-center mt-8"><Link href="/menu" className="button-primary">See the full menu →</Link></div>
      </section>

      <section className="bg-[#2B1810] text-white">
        <div className="container py-14 grid md:grid-cols-[1.4fr_1fr] gap-8 items-center">
          <div><span className="eyebrow">Your corner of the neighbourhood</span><h2 className="font-serif text-4xl font-bold mt-3">Coffee is better<br />when we share it.</h2><p className="text-[#D6C7B5] leading-relaxed max-w-xl mt-3">Drop by for a quick espresso, settle in with a book, or gather your favourite people around the table. There is always room for one more.</p></div>
          <div className="flex flex-wrap md:justify-end gap-3"><Link href="/reserve" className="button-primary">Save your seat</Link><Link href="/about" className="button-secondary">Our story</Link></div>
        </div>
      </section>
    </main>
  );
}
