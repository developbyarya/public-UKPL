"use client"
import { GradientButton } from "@/components/elements/Button";
import { DashboardGradientBox } from "@/components/fragments/Box";
import Image from "next/image";

export default function FailedPage() {
    return (
        <div className="min-h-screen flex items-center justify-center p-4">
            <div className="max-w-md w-full">
                <DashboardGradientBox className="font-[Krona_One] text-center">
                    <div className="flex flex-col items-center">
                        <Image
                            src="/sad.webp"
                            width={200}
                            height={200}
                            alt="Payment Failed"
                            className="mb-6"
                        />

                        <h1 className="text-2xl font-bold mb-4 text-red-500">
                            Transaksi Gagal
                        </h1>

                        <p className="text-sm text-gray-300 mb-8 leading-relaxed">
                            Maaf, pembayaran Anda tidak dapat diproses.
                            Silakan coba lagi atau hubungi tim support kami
                            jika masalah berlanjut.
                        </p>

                        <div className="flex flex-col gap-3 w-full">
                            <GradientButton
                                href="/dashboard/my-competition"
                                className="w-full py-3"
                            >
                                Kembali ke Dashboard
                            </GradientButton>

                            <button
                                onClick={() => window.history.back()}
                                className="w-full py-3 px-4 rounded-xl border border-gray-600 text-gray-300 hover:bg-gray-700 transition-colors"
                            >
                                Coba Lagi
                            </button>
                        </div>
                    </div>
                </DashboardGradientBox>
            </div>
        </div>
    );
} 