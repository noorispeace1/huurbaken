"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";
import DashboardSpinner from "@/component/dashboard/DashboardSpinner";

const DashboardRedirectPage = () => {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  useEffect(() => {
    if (isPending) return; // wait for session to load

    if (!session) {
      router.replace("/auth/signin");
      return;
    }

    const rawRole = session.user?.role || "Tenant";
    const role = rawRole.charAt(0).toUpperCase() + rawRole.slice(1).toLowerCase();

    if (role === "Owner") {
      router.replace("/dashboard/owner");
    } else if (role === "Admin") {
      router.replace("/dashboard/admin");
    } else {
      // Default → Tenant
      router.replace("/dashboard/tenant");
    }
  }, [session, isPending, router]);

  // Loading spinner while redirecting
  return (
    <DashboardSpinner
      variant="full"
      label="Redirecting to your dashboard..."
      sublabel="Please wait a moment"
    />
  );
};

export default DashboardRedirectPage;
