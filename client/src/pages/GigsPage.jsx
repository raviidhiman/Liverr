import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import api from "../api/axios";
import GigCard from "../components/gigs/GigCard";
import Spinner from "../components/common/Spinner";
import Icon from "../components/common/Icons";
import { CATEGORIES } from "../utils/helpers";

const SORTS = [["newest", "Newest"], ["popular", "Most popular"], ["rating", "Best rated"], ["price_asc", "Price: low to high"], ["price_desc", "Price: high to low"]];

export default function GigsPage() {
  const [params, setParams] = useSearchParams();
  const [data, setData] = useState({ gigs: [], total: 0, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [price, setPrice] = useState({ min: params.get("min") || "", max: params.get("max") || "" });

  const get = (k, d = "") => params.get(k) || d;
  const set = (patch) => {
    const next = new URLSearchParams(params);
    Object.entries(patch).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    if (!("page" in patch)) next.delete("page");
    setParams(next);
  };

  useEffect(() => {
    setLoading(true); setError("");
    api.get(`/gigs?${params.toString()}&limit=12`)
      .then((r) => setData(r.data))
      .catch(() => setError("Could not load gigs. Is the server running?"))
      .finally(() => setLoading(false));
  }, [params]);

  const page = Number(get("page", 1));
  const hasFilters = get("search") || get("category") || get("min") || get("max") || get("delivery");

  return (
    <div className="container py-10 lg:py-12">
      <p className="eyebrow">Marketplace</p>
      <h1 className="font-serif text-[32px] sm:text-[40px] font-medium leading-tight tracking-[-0.01em] mt-2">
        {get("search") ? `Results for "${get("search")}"` : get("category") || "All services"}
      </h1>
      <p className="text-ink-mute text-sm mt-2 tabular-nums">{data.total} service{data.total === 1 ? "" : "s"} available</p>

      <div className="grid lg:grid-cols-[240px_1fr] gap-8 lg:gap-12 mt-8">
        <aside className="space-y-7 lg:sticky lg:top-24 lg:self-start" aria-label="Filters">
          <div>
            <h3 className="field-label mb-2">Category</h3>
            <div className="space-y-0.5">
              <button
                onClick={() => set({ category: "" })}
                className={`flex items-center gap-2.5 text-sm w-full text-left px-3 py-2 rounded-lg transition-colors ${!get("category") ? "bg-paper-raised text-ink font-medium" : "text-ink-soft hover:bg-paper-raised/60"}`}
              >
                All categories
              </button>
              {CATEGORIES.map((c) => (
                <button
                  key={c.name}
                  onClick={() => set({ category: c.name })}
                  className={`flex items-center gap-2.5 text-sm w-full text-left px-3 py-2 rounded-lg transition-colors ${get("category") === c.name ? "bg-paper-raised text-ink font-medium" : "text-ink-soft hover:bg-paper-raised/60"}`}
                >
                  <Icon name={c.icon} size={16} className={get("category") === c.name ? "text-brand" : "text-ink-mute"} />
                  {c.name}
                </button>
              ))}
            </div>
          </div>
          <div>
            <h3 className="field-label mb-2">Budget (₹)</h3>
            <div className="flex gap-2">
              <label className="flex-1">
                <span className="sr-only">Minimum budget</span>
                <input className="input !py-2" type="number" min="0" placeholder="Min" value={price.min} onChange={(e) => setPrice({ ...price, min: e.target.value })} />
              </label>
              <label className="flex-1">
                <span className="sr-only">Maximum budget</span>
                <input className="input !py-2" type="number" min="0" placeholder="Max" value={price.max} onChange={(e) => setPrice({ ...price, max: e.target.value })} />
              </label>
            </div>
            <button onClick={() => set({ min: price.min, max: price.max })} className="btn-secondary w-full mt-2 !py-2">Apply budget</button>
          </div>
          <div>
            <h3 className="field-label mb-2">Delivery time</h3>
            <select className="input !py-2" aria-label="Delivery time" value={get("delivery")} onChange={(e) => set({ delivery: e.target.value })}>
              <option value="">Any time</option><option value="1">Up to 1 day</option><option value="3">Up to 3 days</option><option value="7">Up to 7 days</option>
            </select>
          </div>
          {hasFilters && (
            <button onClick={() => { setPrice({ min: "", max: "" }); setParams({}); }} className="text-sm text-[#9d2a22] font-medium hover:underline">
              Clear all filters
            </button>
          )}
        </aside>

        <div>
          <div className="flex justify-end mb-5">
            <label className="text-sm text-ink-soft flex items-center gap-2">
              Sort by
              <select className="input !w-auto !py-2" value={get("sort", "newest")} onChange={(e) => set({ sort: e.target.value })}>
                {SORTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </label>
          </div>
          {error && <div className="alert-error">{error}</div>}
          {loading ? <Spinner /> : data.gigs.length === 0 && !error ? (
            <div className="text-center py-20 text-ink-soft border border-dashed border-black/15 rounded-2xl">
              <Icon name="search" size={28} className="mx-auto text-ink-mute" />
              <p className="mt-3 font-medium text-ink">No services match these filters</p>
              <p className="text-sm mt-1">Try a broader category or clear the price range.</p>
            </div>
          ) : (
            <div className="gig-grid">{data.gigs.map((g) => <GigCard key={g._id} gig={g} />)}</div>
          )}
          {data.pages > 1 && (
            <div className="flex justify-center items-center gap-3 mt-10">
              <button className="btn-secondary !py-2" disabled={page <= 1} onClick={() => set({ page: String(page - 1) })}>
                <Icon name="arrowLeft" size={16} /> Prev
              </button>
              <span className="text-sm text-ink-soft tabular-nums">Page {page} of {data.pages}</span>
              <button className="btn-secondary !py-2" disabled={page >= data.pages} onClick={() => set({ page: String(page + 1) })}>
                Next <Icon name="arrowRight" size={16} />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
