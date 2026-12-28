import { Link } from "react-router-dom";
import Logo from "./Logo";
import { CATEGORIES } from "../../utils/helpers";

export default function Footer() {
  return (
    <footer className="bg-ink text-[#cfc6b7] mt-20">
      <div className="container py-14 grid gap-10 md:grid-cols-4">
        <div className="md:col-span-2">
          <Logo light />
          <p className="mt-4 text-sm text-[#a79d8f] max-w-sm leading-relaxed">
            Liverr connects businesses with independent freelancers. Find the right service, pay securely, and get the work delivered.
          </p>
        </div>
        <div>
          <h4 className="text-paper font-medium text-sm mb-4">Categories</h4>
          <ul className="space-y-2.5 text-sm">
            {CATEGORIES.slice(0, 5).map((c) => (
              <li key={c.name}><Link className="hover:text-paper transition-colors" to={`/gigs?category=${encodeURIComponent(c.name)}`}>{c.name}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="text-paper font-medium text-sm mb-4">Liverr</h4>
          <ul className="space-y-2.5 text-sm">
            <li><Link className="hover:text-paper transition-colors" to="/gigs">Explore gigs</Link></li>
            <li><Link className="hover:text-paper transition-colors" to="/register">Become a seller</Link></li>
            <li><Link className="hover:text-paper transition-colors" to="/login">Sign in</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 py-5 text-center text-xs text-[#8a8174]">
        © {new Date().getFullYear()} Liverr. Freelance services marketplace.
      </div>
    </footer>
  );
}
