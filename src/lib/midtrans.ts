import Midtrans from "midtrans-client"
import { baseUrl } from "./base_url"

export const midtransClient = new Midtrans.Snap({
    isProduction: process.env.NODE_ENV === 'production',
    serverKey: process.env.MIDTRANS_SERVER_KEY,
    // clientKey: process.env.MIDTRANS_CLIENT_KEY
    // notificationUrl: `${baseUrl}/api/transactions/callback`,
})

console.log("MIDTRANS ENV", process.env.NODE_ENV)
if (process.env.NODE_ENV !== 'production') {
    midtransClient.httpClient.http_client.defaults.headers.common['X-Override-Notification'] = `${process.env.MIDTRANS_NOTIFICATION_URL}/api/transactions/callback`
}
export const createTransaction = async (orderId: string, amount: number, teams_id: string) => {
    const transaction = await midtransClient.createTransaction({
        transaction_details: {
            order_id: orderId,
            gross_amount: amount
        },
        callbacks: {
            "finish": `${baseUrl}/payment/success`,
            "error": `${baseUrl}/payment/failed`,

        },
        gopay: {
            enable_callback: true,
            callback_url: `${baseUrl}/payment/success`,
        },
        enabled_payments: ['other_qris'],
        item_details: [
            {
                id: teams_id,
                name: 'Pendaftaran Lomba + Biaya QRIS',
                price: amount,
                quantity: 1
            }
        ]
    })

    return transaction
}