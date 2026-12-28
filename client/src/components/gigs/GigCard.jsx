import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Stars from "../common/Stars";
import Avatar from "../common/Avatar";
import Icon from "../common/Icons";
import { toneFor, categoryIcon, inr } from "../../utils/helpers";

export default function GigCard({ gig }) {
  const { user, toggleFavorite } = useAuth();
  const navigate = useNavigate();
  const isFav = user?.favorites?.some((id) => String(id) === String(gig._id));
  const basic = gig.packages?.basic;

  const onHeart = async (e) => {
    e.preventDefault(); e.stopPropagation();
    if (!user) return navigate("/login");
    try { await toggleFavorite(gig._id); } catch { /* ignore */ }
  };

  return (
    <Link to={`/gigs/${gig._id}`} className="card card-hover block group">
      <div className="relative h-40 w-full border-b border-black/5" style={{ background: toneFor(gig.title) }}>
        {gig.coverImage ? (
          <img src={gig.coverImage} alt={gig.title} className="h-full w-full object-cover" loading="lazy" />
        ) : (
          <>
            <div className="h-full w-full flex items-center justify-center text-ink/50">
              <Icon name={categoryIcon(gig.category)} size={44} strokeWidth={1.25} />
            </div>
            <span className="absolute left-4 bottom-3 font-mono text-[11px] text-ink/60">{gig.category}</span>
          </>
        )}
        <button
          onClick={onHeart}
          aria-label={isFav ? "Remove from saved" : "Save gig"}
          aria-pressed={isFav}
          className="absolute top-3 right-3 w-8 h-8 rounded-full bg-paper-card border border-black/10 flex items-center justify-center text-ink-soft hover:text-ink transition-colors"
        >
          <Icon name="heart" size={16} filled={!!isFav} className={isFav ? "text-[#b3261e]" : ""} />
        </button>
      </div>
      <div className="p-4">
        <div className="flex items-center gap-2 mb-2.5">
          <Avatar user={gig.seller} size={24} />
          <span className="text-[13px] font-medium truncate">{gig.seller?.name}</span>
          {gig.seller?.sellerLevel && gig.seller.sellerLevel !== "New Seller" && (
            <span className="ml-auto font-mono text-[11px] text-ink-mute whitespace-nowrap">{gig.seller.sellerLevel}</span>
          )}
        </div>
        <h3 className="text-[15px] leading-snug line-clamp-2 h-[42px] font-medium group-hover:text-brand transition-colors">{gig.title}</h3>
        <div className="mt-2.5"><Stars rating={gig.rating} count={gig.reviewCount} /></div>
        <div className="mt-3 pt-3 border-t border-dotted border-black/15 flex justify-between items-baseline">
          <span className="font-mono text-[11px] text-ink-mute">From</span>
          <span className="font-semibold text-base tabular-nums">{inr(basic?.price)}</span>
        </div>
      </div>
    </Link>
  );
}
