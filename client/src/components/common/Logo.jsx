import { Link } from "react-router-dom";
export default function Logo({ light = false }) {
  return (
    <Link to="/" aria-label="Liverr home" className={`font-serif text-[26px] font-semibold leading-none tracking-tight ${light ? "text-paper" : "text-ink"}`}>
      Liverr<span className="text-brand-bright">.</span>
    </Link>
  );
}
