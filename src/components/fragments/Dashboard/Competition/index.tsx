import { DashboardSectionTitle } from "@/components/elements/Typography"
import { DashboardGradientBox } from "@/components/fragments/Box"
import Link from "next/link"

export function CreateOrJoinSection({ competitionType }) {
  return (
    <div>
      <DashboardSectionTitle className="">Join Competition</DashboardSectionTitle>
        <div className="pb-10">
           <div className="max-w-[500px] mx-auto mt-16">
               <DashboardGradientBox className="font-[Krona_One]">
                 <h2 className="text-center text-xl">Buat Tim Baru atau Gabung Tim?</h2>
                 <ul className="mt-10 flex flex-col gap-7 justify-around">
                   <li><Link className="border py-5 hover:bg-[var(--color-primary)] text-center rounded-full w-full inline-block" href={`/dashboard/join-competition/${competitionType}/create`}>Buat Tim</Link></li>
                   <li><Link className="border py-5 hover:bg-[var(--color-primary)] text-center rounded-full w-full inline-block" href={`/dashboard/join-competition/${competitionType}/join`}>Gabung Tim</Link></li>
                 </ul>
               </DashboardGradientBox>
           </div>
        </div>
    </div>
  )
}
