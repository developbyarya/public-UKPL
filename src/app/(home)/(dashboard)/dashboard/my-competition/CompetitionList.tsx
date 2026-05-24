import Link from "next/link";
import Image from "next/image";
import { DashboardGradientBox } from "@/components/fragments/Box"
import { cookies } from "next/headers";
import { MessageWithIcon } from "@/components/fragments/Dashboard"
import { baseUrl } from "@/lib/base_url";

export default async function CompetitionList() {
  const cookieStore = await cookies();
  const teamsResponse = await fetch(`${baseUrl}/api/teams`, {
    method: "GET",
    headers: {
      "Authorization": `Bearer ${cookieStore.get("token")?.value}`
    }
  });

  const response = await teamsResponse.json()

  let teams: any[] = [];

  if (response.success) {
    teams = response.data.teams;
  }

  if (teams.length == 0) {
    return (
      <div className="flex mt-32 justify-center items-center font-[Krona_One] flex-col">
        <h3 className="text-center mb-2">Oops! Kamu belum mendaftar kompetisi apapun!</h3>
        <h3 className="text-center">Daftar kompetisi terlebih dahulu untuk gabung tim</h3>
        <Image className="mt-10" alt="Sad" src="/sad.webp" width={300} height={300}></Image>
      </div>
    )
  }

  teams = teams.map((team) => {
    return {
      id: team.team_id,
      type: team.competition.competition_name,
      isVerified: (team.team_status === "UNVERIFIED") ? false : true,
      team: {
        name: team.team_name,
        code: team.join_code,
        leader: team.leader.full_name
      }
    }
  })

  return (
    (teams.map((item, index) => {
      return (
        <li key={index} className="mb-5 list-none">
          <DashboardGradientBox key={index}>
            <div className="flex flex-col md:flex-row justify-between rounded-2xl p-5 font-[Krona_One]">
              <div>
                <h3 className="mb-3">{item.type}</h3>
                <h4 className="text-sm mb-2">Nama Tim: {item.team.name}</h4>
                <h4 className="text-sm mb-2">Kode Tim: {item.team.code}</h4>
                <h4 className="text-sm mb-2">Ketua Tim: {item.team.leader}</h4>
              </div>
              <div className="mt-3 md:mt-0">
                <div className="flex flex-col gap-5">
                  {item.isVerified ? (
                    <h4 className="bg-[#69FF7D] px-5 py-3 min-w-48 rounded-xl text-center">Verified</h4>
                  ) : (
                    <h4 className="bg-[#D01F1F] px-5 py-3 min-w-48 rounded-xl text-center">Not Verified</h4>
                  )}
                  <div>
                    <Link className="bg-[rgba(217,217,217,.3)] hover:bg-[rgba(217,217,217,.5)] inline-block w-full py-3 min-w-48 rounded-xl text-center" href={`/dashboard/my-competition/${item.id}`}>Lihat Tim</Link>
                  </div>
                </div>
              </div>
            </div>
          </DashboardGradientBox>
        </li>
      )
    })
    )
  )
}
