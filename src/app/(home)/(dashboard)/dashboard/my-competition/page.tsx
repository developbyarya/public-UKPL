import { DashboardSectionTitle } from "@/components/elements/Typography"
import CompetitionList from "./CompetitionList"

export default function MyCompetitionPage() {
  return (
    <div className="h-full">
      <DashboardSectionTitle className="">My Competition</DashboardSectionTitle>
      <CompetitionList></CompetitionList>
    </div>
  )
}
