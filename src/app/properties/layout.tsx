import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function PropertiesLayout({ children }: { children: React.ReactNode }) {
  let session = null;

  try {
    session = await auth.api.getSession({
      headers: await headers(),
    });
  } catch (error) {
    console.error("Failed to verify session in PropertiesLayout:", error);
  }

  if (!session?.user) {
    redirect("/auth/signin");
  }

  return <>{children}</>;
}
