import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="frame interior">
      <h1>Page unavailable</h1>
      <p className="lead">
        The page may have moved or the service may be paused.
      </p>
      <Link className="button button-primary" href="/">
        <ArrowLeft size={16} /> Back to marketplace
      </Link>
    </div>
  );
}
