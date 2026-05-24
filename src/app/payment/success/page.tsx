"use client"
import { GradientButton } from "@/components/elements/Button";
import { DashboardGradientBox } from "@/components/fragments/Box";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

function SuccessContent() {
    // get all query params
    const searchParams = useSearchParams();
    const params = Object.fromEntries(searchParams.entries());

    return (
        <div className="min-h-screen flex items-center justify-center p-4">
            <div className="max-w-md w-full">
                <DashboardGradientBox className="font-[Krona_One] text-center">
                    <div className="flex flex-col items-center">
                        <Image
                            src="/happy.webp"
                            width={200}
                            height={200}
                            alt="Payment Success"
                            className="mb-6"
                        />

                        <h1 className="text-2xl font-bold mb-4 text-green-500">
                            Pembayaran Berhasil!
                        </h1>

                        <p className="text-sm text-gray-300 mb-8 leading-relaxed">
                            Terima kasih telah melakukan pembayaran!
                            Tim kami akan memverifikasi pembayaran Anda segera.
                            Mohon tunggu konfirmasi selanjutnya.
                        </p>

                        <div className="w-full">
                            <GradientButton
                                href="/dashboard/my-competition"
                                className="w-full py-3"
                            >
                                Kembali ke Dashboard
                            </GradientButton>
                        </div>
                    </div>
                </DashboardGradientBox>
            </div>
        </div>
    );
}

export default function SuccessPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen flex items-center justify-center p-4">
                <div className="max-w-md w-full">
                    <DashboardGradientBox className="font-[Krona_One] text-center">
                        <div className="flex flex-col items-center">
                            <div className="w-[200px] h-[200px] bg-gray-600 rounded-lg mb-6 animate-pulse"></div>
                            <div className="h-8 bg-gray-600 rounded mb-4 animate-pulse"></div>
                            <div className="space-y-2">
                                <div className="h-4 bg-gray-600 rounded animate-pulse"></div>
                                <div className="h-4 bg-gray-600 rounded animate-pulse"></div>
                                <div className="h-4 bg-gray-600 rounded animate-pulse"></div>
                            </div>
                            <div className="w-full h-12 bg-gray-600 rounded mt-8 animate-pulse"></div>
                        </div>
                    </DashboardGradientBox>
                </div>
            </div>
        }>
            <SuccessContent />
        </Suspense>
    );
}