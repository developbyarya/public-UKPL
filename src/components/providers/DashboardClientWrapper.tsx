'use client';

import { ReactNode } from 'react';
import { WideContainer } from "@/components/layouts/Container";
import DashboardSidebar from "@/components/fragments/DashboardSidebar";
import { DashboardProvider, useUser } from "@/hooks/context/dashboardContext";
import { Participant } from "@prisma/client";
import PleaseVerifyMassage from "@/app/(home)/(dashboard)/pleaseVerifyMassage";
import Image from "next/image";
interface DashboardClientWrapperProps {
    children: ReactNode;
    initialUser: Participant;
}

function DashboardContent({ children }: { children: ReactNode }) {
    const { user, isLoading } = useUser();

    if (isLoading) {
        return (
            <WideContainer className="">
                <div className="flex gap-10 py-10" style={{
                    height: "calc(100vh - 90px)"
                }}>
                    <div className="flex-1 hidden lg:block">
                        <DashboardSidebar />
                    </div>
                    <div className="flex-4 flex items-center justify-center">
                        <div className="text-center">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
                            <p className="mt-2">Loading...</p>
                        </div>
                    </div>
                </div>
            </WideContainer>
        );
    }

    return (
        <>
            <Image className="fixed -z-1 -left-[10%] -top-[150px]" src="/ellipse/red-ellipse.svg" alt="" height={737} width={734} />

            <Image className="fixed -z-1 top-[8%] right-0" src="/ellipse/ellipse-10.svg" alt="" height={800} width={800} />
            <Image className="fixed -z-1 top-[6%] -right-[15%]" src="/ellipse/ellipse-15.svg" alt="" height={800} width={800} />

            <Image className="fixed -z-1 top-[25%] right-[10%]" src="/ellipse/ellipse-13.svg" alt="" height={500} width={500} />
            <Image className="fixed -z-1 top-[27%] right-[8%]" src="/ellipse/ellipse-14.svg" alt="" height={690} width={675} />

            <WideContainer className="">
                <div className="flex gap-10 py-10" style={{
                    height: "calc(100vh - 90px)"
                }}>
                    <div className="w-[400px] hidden lg:block">
                        <DashboardSidebar></DashboardSidebar>
                    </div>
                    {user?.email_verification_status === "VERIFIED" ? (
                        <div className="flex-4">{children}</div>
                    ) : (
                        <div className="flex-4">
                            <PleaseVerifyMassage />
                        </div>
                    )}
                </div>
            </WideContainer>
        </>
    );
}

export default function DashboardClientWrapper({
    children,
    initialUser
}: DashboardClientWrapperProps) {
    return (
        <DashboardProvider initialUser={initialUser}>
            <DashboardContent>
                {children}
            </DashboardContent>
        </DashboardProvider>
    );
}