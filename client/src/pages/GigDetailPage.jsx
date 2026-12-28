import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import Spinner from "../components/common/Spinner";
import Stars from "../components/common/Stars";
import Avatar from "../components/common/Avatar";
import Icon from "../components/common/Icons";
import { toneFor, categoryIcon, inr, errMsg, dateFmt } from "../utils/helpers";

const TIERS = ["basic", "standard", "premium"];

export default function GigDetailPage() {
  const { id } = useParams();
  const { user, toggleFavorite } = useAuth();
  const navigate = useNavigate();
  const [gig, setGig] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [tier, setTier] = useState("basic");
  const [requirements, setRequirements] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setLoading(true);
    Promise.all([api.get(`/gigs/${id}`), api.get(`/reviews/gig/${id}`)])
      .then(([g, r]) => { setGig(g.data.gig); setReviews(r.data.reviews); })
      .catch(() => setGig(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Spinner full />;
  if (!gig) return (
    <div className="container py-20 text-center">
      <h1 className="font-serif text-3xl font-medium">Gig not found</h1>
      <Link to="/gigs" className="btn-primary mt-5 inline-flex">Browse gigs</Link>
    </div>
  );

  const available = TIERS.filter((t) => gig.packages?.[t]?.price);
  const pkg = gig.packages[tier] || gig.packages.basic;
  const isOwner = user && String(user._id) === String(gig.seller._id);
  const isFav = user?.favorites?.some((x) => String(x) === String(gig._id));

  const order = async () => {
    if (!user) return navigate("/login", { state: { from: `/gigs/${id}` } });
    setError(""); setBusy(true);
    try {
      const r = await api.post("/orders", { gigId: gig._id, packageType: tier, requirements });
      navigate(`/payment/${r.data.order._id}`);
    } catch (e) { setError(errMsg(e)); setBusy(false); }
  };

  const contact = async () => {
    if (!user) return navigate("/login", { state: { from: `/gigs/${id}` } });
    try {
      const r = await api.post("/messages/conversations", { recipientId: gig.seller._id, gigId: gig._id });
      navigate(`/inbox?conv=${r.data.conversation._id}`);
    } catch (e) { setError(errMsg(e)); }
  };

  return (
    <div className="container py-8 lg:py-10 grid lg:grid-cols-[1fr_380px] gap-8 lg:gap-12">
      <div className="min-w-0">
        <nav aria-label="Breadcrumb" className="text-sm text-ink-mute mb-4 flex items-center gap-2">
          <Link to="/gigs" className="hover:text-ink transition-colors">Gigs</Link>
          <span aria-hidden="true">/</span>
          <Link className="hover:text-ink transition-colors" to={`/gigs?category=${encodeURIComponent(gig.category)}`}>{gig.category}</Link>
        </nav>
        <div className="flex items-start justify-between gap-4">
          <h1 className="font-serif text-[30px] sm:text-[38px] font-medium leading-[1.15] tracking-[-0.01em]">{gig.title}</h1>
          {user && !isOwner && (
            <button
              onClick={() => toggleFavorite(gig._id)}
              title={isFav ? "Remove from saved" : "Save gig"}
              aria-label={isFav ? "Remove from saved" : "Save gig"}
              aria-pressed={!!isFav}
              className="w-10 h-10 shrink-0 rounded-full border border-black/10 bg-paper-card flex items-center justify-center text-ink-soft hover:text-ink transition-colors"
            >
              <Icon name="heart" size={18} filled={!!isFav} className={isFav ? "text-[#b3261e]" : ""} />
            </button>
          )}
        </div>

        <div className="flex items-center gap-3 mt-5">
          <Avatar user={gig.seller} size={40} />
          <div>
            <Link to={`/profile/${gig.seller._id}`} className="font-medium hover:underline underline-offset-4">{gig.seller.name}</Link>
            <div className="flex items-center gap-2 text-sm text-ink-mute">
              <Stars rating={gig.seller.rating} count={gig.seller.reviewCount} />
              <span aria-hidden="true">·</span>
              <span>{gig.seller.sellerLevel}</span>
            </div>
          </div>
        </div>

        <div className="mt-6 rounded-2xl overflow-hidden border border-black/10" style={{ background: toneFor(gig.title) }}>
          {gig.coverImage ? (
            <img src={gig.coverImage} alt={gig.title} className="w-full max-h-[420px] object-cover" />
          ) : (
            <div className="h-56 sm:h-72 relative flex items-center justify-center text-ink/45">
              <Icon name={categoryIcon(gig.category)} size={72} strokeWidth={1.1} />
              <span className="absolute left-5 bottom-4 font-mono text-[12px] text-ink/60">{gig.category}</span>
            </div>
          )}
        </div>

        <h2 className="font-serif text-[24px] font-medium mt-10 mb-3">About this gig</h2>
        <p className="whitespace-pre-line text-ink-soft leading-[1.65]">{gig.description}</p>
        {gig.tags?.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-5">
            {gig.tags.map((t) => (
              <Link key={t} to={`/gigs?search=${encodeURIComponent(t)}`} className="tag hover:bg-black/10 transition-colors">{t}</Link>
            ))}
          </div>
        )}

        {available.length > 1 && (
          <div className="mt-12">
            <h2 className="font-serif text-[24px] font-medium mb-4">Compare packages</h2>
            <div className="overflow-x-auto card">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-paper-raised/70 text-left">
                    <th className="p-3.5 font-medium text-ink-mute w-32"></th>
                    {available.map((t) => <th key={t} className="p-3.5 font-medium capitalize">{gig.packages[t].title || t}</th>)}
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-t border-black/5">
                    <td className="p-3.5 text-ink-soft">Price</td>
                    {available.map((t) => <td key={t} className="p-3.5 font-semibold tabular-nums">{inr(gig.packages[t].price)}</td>)}
                  </tr>
                  <tr className="border-t border-black/5">
                    <td className="p-3.5 text-ink-soft">Delivery</td>
                    {available.map((t) => <td key={t} className="p-3.5 tabular-nums">{gig.packages[t].deliveryTime} day{gig.packages[t].deliveryTime === 1 ? "" : "s"}</td>)}
                  </tr>
                  <tr className="border-t border-black/5">
                    <td className="p-3.5 text-ink-soft">Revisions</td>
                    {available.map((t) => <td key={t} className="p-3.5 tabular-nums">{gig.packages[t].revisions}</td>)}
                  </tr>
                  <tr className="border-t border-black/5">
                    <td className="p-3.5 text-ink-soft align-top">Includes</td>
                    {available.map((t) => (
                      <td key={t} className="p-3.5 align-top">
                        {(gig.packages[t].features || []).map((f, i) => (
                          <div key={i} className="flex items-start gap-2 py-0.5">
                            <Icon name="check" size={15} className="text-brand mt-0.5" />
                            <span>{f}</span>
                          </div>
                        ))}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        <div className="mt-12 card p-6 flex gap-4">
          <Avatar user={gig.seller} size={56} />
          <div className="min-w-0">
            <p className="eyebrow">Seller</p>
            <h2 className="font-serif text-[22px] font-medium mt-1">About the seller</h2>
            <Link to={`/profile/${gig.seller._id}`} className="font-medium hover:underline underline-offset-4">{gig.seller.name}</Link>
            <p className="text-sm text-ink-mute mt-0.5">
              {[gig.seller.country, gig.seller.createdAt && `Member since ${dateFmt(gig.seller.createdAt)}`].filter(Boolean).join(" · ")}
            </p>
            {gig.seller.bio && <p className="text-sm text-ink-soft mt-3 leading-relaxed">{gig.seller.bio}</p>}
            {!isOwner && (
              <button onClick={contact} className="btn-secondary mt-4 !py-2">
                <Icon name="message" size={16} /> Contact seller
              </button>
            )}
          </div>
        </div>

        <div className="mt-12">
          <div className="flex items-center gap-3 mb-4">
            <h2 className="font-serif text-[24px] font-medium">Reviews</h2>
            <Stars rating={gig.rating} count={gig.reviewCount} />
          </div>
          {reviews.length === 0 ? <p className="text-ink-mute text-sm">No reviews yet.</p> : (
            <div className="space-y-6">
              {reviews.map((r) => (
                <div key={r._id} className="border-b border-black/10 pb-6 last:border-0">
                  <div className="flex items-center gap-3">
                    <Avatar user={r.reviewer} size={34} />
                    <div>
                      <div className="font-medium text-sm">{r.reviewer?.name}</div>
                      <div className="text-xs text-ink-mute">{r.reviewer?.country} {dateFmt(r.createdAt)}</div>
                    </div>
                  </div>
                  <div className="mt-2.5"><Stars rating={r.rating} /></div>
                  <p className="text-sm text-ink-soft mt-1.5 leading-relaxed">{r.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <aside>
        <div className="card sticky top-24">
          <div className="flex border-b border-black/10" role="tablist" aria-label="Packages">
            {available.map((t) => (
              <button
                key={t}
                role="tab"
                aria-selected={tier === t}
                onClick={() => setTier(t)}
                className={`flex-1 py-3 text-sm font-medium capitalize border-b-2 -mb-px transition-colors ${tier === t ? "border-brand text-brand" : "border-transparent text-ink-mute hover:text-ink"}`}
              >
                {t}
              </button>
            ))}
          </div>
          <div className="p-6">
            <div className="flex justify-between items-baseline gap-3">
              <h3 className="font-medium text-[17px] capitalize">{pkg.title || tier}</h3>
              <span className="font-serif text-[28px] font-semibold leading-none tabular-nums">{inr(pkg.price)}</span>
            </div>
            {pkg.description && <p className="text-sm text-ink-soft mt-3 leading-relaxed">{pkg.description}</p>}
            <div className="text-sm text-ink-soft mt-4 flex flex-wrap gap-x-5 gap-y-2">
              <span className="inline-flex items-center gap-1.5"><Icon name="clock" size={16} className="text-ink-mute" /> {pkg.deliveryTime} day delivery</span>
              <span className="inline-flex items-center gap-1.5"><Icon name="refresh" size={16} className="text-ink-mute" /> {pkg.revisions} revision{pkg.revisions === 1 ? "" : "s"}</span>
            </div>
            {pkg.features?.length > 0 && (
              <ul className="mt-4 pt-4 border-t border-dotted border-black/15 text-sm space-y-2">
                {pkg.features.map((f, i) => (
                  <li key={i} className="flex items-start gap-2 text-ink-soft">
                    <Icon name="check" size={15} className="text-brand mt-0.5" /> {f}
                  </li>
                ))}
              </ul>
            )}

            {isOwner ? (
              <Link to={`/gigs/${gig._id}/edit`} className="btn-secondary w-full mt-6">Edit this gig</Link>
            ) : (
              <>
                <label className="field-label mt-6" htmlFor="requirements">Requirements <span className="font-normal text-ink-mute">(optional)</span></label>
                <textarea id="requirements" className="input" rows={3} maxLength={2000} placeholder="Tell the seller what you need" value={requirements} onChange={(e) => setRequirements(e.target.value)} />
                {error && <div className="alert-error mt-3">{error}</div>}
                <button onClick={order} disabled={busy} className="btn-primary w-full mt-4">
                  {busy ? "Creating order..." : `Continue · ${inr(pkg.price)}`}
                </button>
                <button onClick={contact} className="btn-secondary w-full mt-2">
                  <Icon name="message" size={16} /> Contact seller
                </button>
                <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-ink-mute">
                  <Icon name="lock" size={13} /> Payments are verified securely on our server
                </p>
              </>
            )}
          </div>
        </div>
      </aside>
    </div>
  );
}
