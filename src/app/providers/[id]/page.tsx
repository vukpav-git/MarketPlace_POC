import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { notFound } from "next/navigation";
import { marketplace } from "../../../lib/server";
import { ServiceCard } from "../../catalog";

export const dynamic = "force-dynamic";

export default async function Provider({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const profile = marketplace().profile(id);
  if (!profile) notFound();
  const listings = marketplace()
    .sellerListings(id)
    .filter((item) => item.state === "published");
  return (
    <div className="frame interior">
      <Link className="text-link back" href="/#services">
        <ArrowLeft size={16} /> Back to services
      </Link>
      <div className="panel profile-panel">
        <span className="avatar tone-design">{profile.initials}</span>
        <h1>{profile.name}</h1>
        <p>{profile.bio}</p>
        <span className="pill">Demo provider</span>
      </div>
      <div className="section-head catalog-section">
        <h2>Services</h2>
      </div>
      {listings.length ? (
        <div className="service-grid">
          {listings.map((item) => (
            <ServiceCard key={item.id} listing={item} />
          ))}
        </div>
      ) : (
        <p className="empty">This provider has no published services.</p>
      )}
    </div>
  );
}
