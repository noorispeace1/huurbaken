import Banner from "@/component/Banner";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import Section from "@/component/Section";
import OwnerLeadForm from "@/component/OwnerLeadForm";
import FeaturedPropertiesSection from "@/component/home/FeaturedPropertiesSection";
import { Property } from "@/types";

export const dynamic = "force-dynamic";

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "http://127.0.0.1:5000";

async function getProperties(): Promise<Property[]> {
  try {
    const res = await fetch(`${BASE_URL}/properties/public`, { cache: "no-store" });
    if (!res.ok) return [];
    return res.json();
  } catch {
    return [];
  }
}

async function getFavoriteIds(userId?: string): Promise<string[]> {
  if (!userId) return [];
  try {
    const res = await fetch(`${BASE_URL}/favorites/ids/${userId}`, { cache: "no-store" });
    if (!res.ok) return [];
    return res.json();
  } catch {
    return [];
  }
}

export default async function Home() {
  const properties = await getProperties();
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  const userId = session?.user?.id;
  const favoriteIds = await getFavoriteIds(userId);

  const approvedProperties = properties.filter(
    (p) => !p.status || p.status === "APPROVED"
  );
  const featuredProperties = approvedProperties.slice(-6).reverse();

  return (
    <div className="min-h-screen">
      <Banner />
      <OwnerLeadForm />
      <FeaturedPropertiesSection
        properties={featuredProperties}
        userId={userId}
        favoriteIds={favoriteIds}
      />
      <Section />
    </div>
  );
}
