import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import PlatformAdmin from "../../components/platform-admin";

export const dynamic = "force-dynamic";

export default async function Page() {
  const jar = await cookies();
  const access = jar.get("gt_access")?.value;
  const base = process.env.API_URL;
  if (!access || !base) {
    notFound();
  }

  let isAdmin = false;
  try {
    const res = await fetch(`${base}/api/v1/platform/me`, {
      method: "GET",
      headers: { Authorization: `Bearer ${access}` },
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (res.ok) {
      const data = (await res.json()) as { admin?: boolean };
      isAdmin = data.admin === true;
    }
  } catch {
    isAdmin = false;
  }

  if (!isAdmin) {
    notFound();
  }

  return <PlatformAdmin />;
}
