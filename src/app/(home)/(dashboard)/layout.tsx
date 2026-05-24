import { baseUrl } from "@/lib/base_url";
import { cookies } from "next/headers";
import { SWRProvider } from "@/components/providers/SWRProvider";
import DashboardClientWrapper from "@/components/providers/DashboardClientWrapper";
import { redirect } from "next/navigation";
import * as Sentry from "@sentry/nextjs";
export default async function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // fetch user
  const token = (await cookies()).get("token")?.value;
  if (!token) {
    redirect(`${baseUrl}/auth/login`);
    return;
  }

  const fetchUser = await fetch(baseUrl + "/api/auth/me", {
    headers: {
      'Authorization': `Bearer ${token}`,
    },
    next: {
      revalidate: 10,
    },
    credentials: "include",
  });


  if (fetchUser.status !== 200) {
    console.error('DashboardLayout - Error status:', fetchUser.status);
    Sentry.captureMessage(`DashboardLayout - Error status: ${fetchUser.status}`, 'error')
    const errorText = await fetchUser.text().catch(() => 'Could not read error response');
    console.error('DashboardLayout - Error response:', errorText);
    Sentry.captureMessage(`DashboardLayout - Error response: ${errorText}`, 'error')
    return <div>Server Error: {fetchUser.status}</div>;
  }

  const fetchJson = await fetchUser.json();

  if (!fetchJson.success) {
    return <div>Server Error: {fetchJson.error}</div>;
  }
  const { data: { user } } = fetchJson;

  return (
    <SWRProvider>
      <DashboardClientWrapper initialUser={user}>
        {children}
      </DashboardClientWrapper>
    </SWRProvider>
  );
}
