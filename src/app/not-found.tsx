import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";

export default function NotFound() {
  return (
    <div className="frame interior editor">
      <section className="panel">
        <Compass className="mb-4 text-primary" size={28} aria-hidden="true" />
        <h1>Page unavailable</h1>
        <p className="lead">
          The page may have moved or the service may be paused.
        </p>
        <Link className="button button-primary" href="/">
          <ArrowLeft size={16} aria-hidden="true" /> Back to marketplace
        </Link>
      </section>
    </div>
  );
}
