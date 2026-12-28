import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/axios";
import GigCard from "../components/gigs/GigCard";
import Icon from "../components/common/Icons";
import Avatar from "../components/common/Avatar";
import Stars from "../components/common/Stars";
import { CATEGORIES, inr } from "../utils/helpers";
import { useAuth } from "../context/AuthContext";

const POPULAR = ["logo design", "website", "SEO", "react", "video editing"];

const STEPS = [
  ["01", "Find the right service", "Browse categories or search for exactly what you need."],
  ["02", "Order and pay securely", "Pick a package, share your requirements and pay through Razorpay."],
  ["03", "Get it delivered", "Chat with your seller, request revisions and approve when you are happy."],
];

export default function HomePage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [q, setQ] = useState("");
  const [gigs, setGigs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/gigs?sort=popular&limit=8").then((r) => setGigs(r.data.gigs)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const search = (term) => navigate(`/gigs?search=${encodeURIComponent(term)}`);
  const featured = gigs[0];

  return (
    <div>
      {/* Hero: text on the left, a live commission docket built from a real listing on the right */}
      <section className="border-b border-black/10">
        <div className="container py-14 lg:py-24 grid lg:grid-cols-[1.05fr_0.95fr] gap-12 lg:gap-16 items-center">
          <div className="rise">
            <p className="eyebrow">Liverr · Freelance services marketplace</p>
            <h1 className="font-serif text-[40px] sm:text-[52px] lg:text-[60px] font-medium leading-[1.05] tracking-[-0.02em] mt-5 text-ink">
              Find the right freelance service for your business
            </h1>
            <p className="mt-6 text-[18px] leading-[28px] text-ink-soft max-w-[34rem]">
              Logo design, websites, SEO, video editing and more from independent freelancers. Pay securely through Razorpay and approve the work when you are happy.
            </p>

            <form onSubmit={(e) => { e.preventDefault(); search(q); }} className="mt-8 flex max-w-xl" role="search">
              <label htmlFor="hero-search" className="sr-only">Search services</label>
              <input
                id="hero-search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search services"
                className="input rounded-r-none border-r-0 !py-3"
              />
              <button className="btn-primary rounded-l-none px-6 !py-3" type="submit">
                <Icon name="search" size={18} />
                Search
              </button>
            </form>

            <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 items-center text-sm">
              <span className="eyebrow">Popular</span>
              {POPULAR.map((p) => (
                <button key={p} onClick={() => search(p)} className="text-ink-soft hover:text-brand underline decoration-black/20 underline-offset-4 hover:decoration-brand transition-colors">
                  {p}
                </button>
              ))}
            </div>
          </div>

          <div className="rise-2">
            {featured ? (
              <figure className="relative bg-paper-card border border-black/10 rounded-2xl shadow-[0_1px_2px_rgba(31,27,22,0.04),0_16px_40px_rgba(31,27,22,0.07)] p-6 sm:p-8 max-w-[460px] lg:ml-auto">
                <div className="flex items-center justify-between gap-4 pb-4 border-b border-black/10">
                  <span className="eyebrow">Commission docket</span>
                  <span className="eyebrow">No. {String(featured._id || "001").slice(-3).toUpperCase()}</span>
                </div>

                <figcaption className="sr-only">A sample commission docket from a live Liverr listing</figcaption>

                <p className="eyebrow mt-5">{featured.category}</p>
                <h2 className="font-serif text-[26px] leading-[1.2] font-medium mt-2 text-ink">{featured.title}</h2>

                <div className="flex items-center gap-3 mt-5">
                  <Avatar user={featured.seller} size={36} />
                  <div className="min-w-0">
                    <div className="text-sm font-medium truncate">{featured.seller?.name}</div>
                    <Stars rating={featured.rating} count={featured.reviewCount} />
                  </div>
                </div>

                <dl className="mt-6 space-y-3 text-sm">
                  <div className="flex items-baseline">
                    <dt className="text-ink-soft">Category</dt>
                    <span className="leader" aria-hidden="true" />
                    <dd className="font-medium">{featured.category}</dd>
                  </div>
                  <div className="flex items-baseline">
                    <dt className="text-ink-soft">Delivery</dt>
                    <span className="leader" aria-hidden="true" />
                    <dd className="font-medium tabular-nums">{featured.packages?.basic?.deliveryTime} day{featured.packages?.basic?.deliveryTime === 1 ? "" : "s"}</dd>
                  </div>
                  <div className="flex items-baseline">
                    <dt className="text-ink-soft">Revisions</dt>
                    <span className="leader" aria-hidden="true" />
                    <dd className="font-medium tabular-nums">{featured.packages?.basic?.revisions}</dd>
                  </div>
                  <div className="flex items-baseline pt-1">
                    <dt className="text-ink font-medium">Starting at</dt>
                    <span className="leader" aria-hidden="true" />
                    <dd className="font-serif text-[28px] font-semibold leading-none tabular-nums text-ink">{inr(featured.packages?.basic?.price)}</dd>
                  </div>
                </dl>

                {featured.seller?.sellerLevel && featured.seller.sellerLevel !== "New Seller" && (
                  <span className="absolute -top-3 right-6 inline-flex items-center gap-1.5 bg-paper-card border-[1.5px] border-brand text-brand rounded-full px-3 py-1 font-mono text-[11px] rotate-[-4deg] shadow-[0_1px_2px_rgba(31,27,22,0.06)]">
                    <Icon name="shield" size={13} />
                    {featured.seller.sellerLevel}
                  </span>
                )}

                <Link
                  to={`/gigs/${featured._id}`}
                  className="mt-7 inline-flex items-center gap-2 text-sm font-medium text-brand hover:text-brand-dark transition-colors"
                >
                  View this gig
                  <Icon name="arrowRight" size={16} />
                </Link>
              </figure>
            ) : (
              <div className="bg-paper-raised border border-black/5 rounded-2xl max-w-[460px] lg:ml-auto h-[420px]" aria-hidden="true" />
            )}
          </div>
        </div>
      </section>

      {/* Categories: a typographic index, one line icon per row */}
      <section className="container py-16 lg:py-20">
        <div className="flex items-end justify-between gap-6 mb-8">
          <div>
            <p className="eyebrow">01 · Categories</p>
            <h2 className="font-serif text-[32px] sm:text-[36px] font-medium leading-tight tracking-[-0.01em] mt-2">Explore categories</h2>
          </div>
          <span className="hidden sm:block text-sm text-ink-mute">{CATEGORIES.length} categories</span>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {CATEGORIES.map((c) => (
            <Link
              key={c.name}
              to={`/gigs?category=${encodeURIComponent(c.name)}`}
              className="group flex items-center gap-4 bg-paper-card border border-black/10 rounded-xl px-5 py-4 hover:border-black/25 transition-colors"
            >
              <span className="w-10 h-10 rounded-[10px] bg-paper-raised flex items-center justify-center text-ink-soft group-hover:text-brand transition-colors">
                <Icon name={c.icon} size={18} />
              </span>
              <span className="text-[15px] font-medium">{c.name}</span>
              <Icon name="arrowRight" size={16} className="ml-auto text-ink-mute group-hover:text-brand transition-colors" />
            </Link>
          ))}
        </div>
      </section>

      {/* Popular gigs */}
      <section className="container pb-16 lg:pb-20">
        <div className="flex items-end justify-between gap-6 mb-8">
          <div>
            <p className="eyebrow">02 · Listings</p>
            <h2 className="font-serif text-[32px] sm:text-[36px] font-medium leading-tight tracking-[-0.01em] mt-2">Popular gigs</h2>
          </div>
          <Link to="/gigs" className="inline-flex items-center gap-2 text-sm font-medium text-brand hover:text-brand-dark transition-colors">
            See all
            <Icon name="arrowRight" size={16} />
          </Link>
        </div>
        {loading ? (
          <div className="flex justify-center py-10"><div className="spinner" /></div>
        ) : gigs.length === 0 ? (
          <p className="text-ink-soft">No gigs yet. Be the first to <Link to="/register" className="text-brand font-medium hover:underline">create one</Link>.</p>
        ) : (
          <div className="gig-grid">{gigs.map((g) => <GigCard key={g._id} gig={g} />)}</div>
        )}
      </section>

      {/* How it works */}
      <section className="bg-paper-raised border-y border-black/10">
        <div className="container py-16 lg:py-20">
          <p className="eyebrow">03 · Process</p>
          <h2 className="font-serif text-[32px] sm:text-[36px] font-medium leading-tight tracking-[-0.01em] mt-2 mb-10">How Liverr works</h2>
          <ol className="grid md:grid-cols-3 gap-8 md:gap-0">
            {STEPS.map(([n, t, d], i) => (
              <li key={n} className={`md:px-8 ${i === 0 ? "md:pl-0" : "md:border-l md:border-black/10"} ${i === 2 ? "md:pr-0" : ""}`}>
                <span className="font-mono text-[13px] text-brand">{n}</span>
                <h3 className="font-serif text-[22px] font-medium mt-3">{t}</h3>
                <p className="text-[15px] leading-[24px] text-ink-soft mt-2 max-w-xs">{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Seller call to action */}
      {!user && (
        <section className="container py-16 lg:py-20">
          <div className="bg-ink text-paper rounded-[20px] px-8 py-10 sm:px-12 sm:py-14 flex flex-col md:flex-row md:items-center justify-between gap-8">
            <div>
              <p className="font-mono text-[12px] text-[#a79d8f]">For freelancers</p>
              <h2 className="font-serif text-[32px] sm:text-[38px] font-medium leading-tight mt-2">Ready to start earning?</h2>
              <p className="mt-3 text-[#cfc6b7] max-w-md">Offer your skills to buyers on Liverr and get paid through the platform.</p>
            </div>
            <Link
              to="/register"
              className="inline-flex items-center justify-center gap-2 bg-brand-bright text-[#082e1d] font-medium text-[15px] px-6 py-3 rounded-[10px] hover:bg-[#22cf80] transition-colors self-start md:self-auto shrink-0"
            >
              Become a seller
              <Icon name="arrowRight" size={18} />
            </Link>
          </div>
        </section>
      )}
    </div>
  );
}
