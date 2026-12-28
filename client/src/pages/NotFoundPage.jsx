import { Link } from "react-router-dom";
export default function NotFoundPage() {
  return (
    <div className="container py-24 text-center">
      <p className="font-mono text-[13px] text-ink-mute">Error 404</p>
      <h1 className="font-serif text-[36px] font-medium mt-2">Page not found</h1>
      <p className="text-gray-500 mt-2">The page you are looking for does not exist or was moved.</p>
      <Link to="/" className="btn-primary mt-6 inline-flex">Back to home</Link>
    </div>
  );
}
