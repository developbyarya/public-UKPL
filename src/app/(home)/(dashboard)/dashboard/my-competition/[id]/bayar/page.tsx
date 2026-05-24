import { baseUrl } from "@/lib/base_url";
import { createTransaction } from "@/lib/midtrans";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import * as Sentry from "@sentry/nextjs";
export default async function BayarPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    // const transaction = await createTransaction(`${id}-${Date.now()}`, 60000);
    // console.log(transaction);
    const cookieStore = await cookies();
    let url = "";
    const token = cookieStore.get("token")?.value;
    try {
        const response = await fetch(`${baseUrl}/api/transactions`, {
            method: "POST",
            body: JSON.stringify({
                team_id: id,
            }),
            headers: {
                "Authorization": `Bearer ${token}`
            }

        })
        if (!response.ok) {
            return <div className="flex flex-col items-center justify-center h-screen">
                <h1 className="text-2xl font-bold">Ups Error</h1>
                <p className="text-sm text-gray-500">Mungkin anda sudah membayar?</p>
            </div>
        }
        const json = await response.json();
        if (!json.success) {
            return <div className="flex flex-col items-center justify-center h-screen">
                <h1 className="text-2xl font-bold">Ups Error</h1>
                <p className="text-sm text-gray-500">{json.error}</p>
            </div>
        }
        const { data: { payment_link } } = json;
        // round amount to 2 decimal places

        url = payment_link;

        // return <p>{url}</p>;
        // return <></>
    } catch (error) {
        if (error instanceof Error && error.message.includes('NEXT_REDIRECT')) {
            console.warn(error);
        } else {
            console.error(error);
            Sentry.captureException(error)
            return <div className="flex flex-col items-center justify-center h-screen">
                <h1 className="text-2xl font-bold">Error</h1>
                <p className="text-sm text-gray-500"></p>
            </div>
        }
    }
    if (url !== "") {
        redirect(url);
    }
}