import { CompetitionTitle } from "@/components/elements/Typography"
import Container from "@/components/layouts/Container"
import { GradientButton, PrimaryButton } from "@/components/elements/Button"
import { InformationCard, BenefitCard } from "@/components/elements/Card"
import Footer from '@/components/fragments/Footer'
import { Timeline, TimelineItem } from "@/components/fragments/Timeline"
import Image from "next/image";

export type CompetitionPageData = {
  title: String,
  icon: String,
  description: String,
  guidebookLink: String,
  informations: String[],
  timelines: TimelineItem[],
  benefits: String[],
  totalPrice: String
}

export default function CompetitionPageLayout({ competitionPageData }: {
  competitionPageData: CompetitionPageData
}) {
  return (
    <>
      <Image className="absolute -left-[10%] -top-[150px] -z-1" src="/ellipse/red-ellipse.svg" alt="" height={737} width={734} />
      <Image className="absolute top-[2300px] md:top-[30%] -left-[20%] -z-1" src="/ellipse/blue-ellipse.svg" alt="" height={469} width={1042} />

      <Image className="absolute top-[8%] right-0 -z-1" src="/ellipse/ellipse-10.svg" alt="" height={800} width={800} />
      <Image className="absolute top-[6%] -right-[15%] -z-1" src="/ellipse/ellipse-15.svg" alt="" height={800} width={800} />
      <div className="mb-20">
        <Container>
          <section className="flex flex-col items-center pt-25">
            <CompetitionTitle>{competitionPageData.title}</CompetitionTitle>
            <div className="mt-8">
              <Image src={competitionPageData.icon as string} width={120} height={200} alt="competition icon"></Image>
            </div>
            <div className="flex flex-col md:flex-row gap-8 mt-8">
              <GradientButton href={competitionPageData.guidebookLink.toString()}>Download Guidebook</GradientButton>
              <div className="flex justify-center">
                <PrimaryButton href="/auth/register">Register Now</PrimaryButton>
              </div>
            </div>

            <div className="mt-15">
              <div className="rounded-xl p-[1px] bg-rainbow-animation">
                <div className="bg-[var(--color-background)] p-5 rounded-xl">
                  <p className="text-center text-xs md:text-base font-[Amiko]">{competitionPageData.description}</p>
                </div>
              </div>
            </div>
          </section>
        </Container>

        <section className="pt-20">
          <Container>
            <CompetitionTitle className="uppercase">Information</CompetitionTitle>
            <div className="mt-10 flex flex-col md:flex-row justify-between gap-7">
              {competitionPageData.informations.map((item, index) => {
                return <InformationCard key={index}>{item}</InformationCard>
              })}
            </div>
          </Container>
        </section>

        <section className="pt-20">
          <Container>
            <CompetitionTitle className="uppercase">Timeline</CompetitionTitle>
            <Timeline>
              {competitionPageData.timelines.map((timeline, index) => {
                return <Timeline.Item key={index} index={index} timelineItem={timeline}></Timeline.Item>
              })}
            </Timeline>
          </Container>
        </section>

        <section className="pt-20">
          <Container>
            <CompetitionTitle className="uppercase">Benefits</CompetitionTitle>
            <ul className="flex flex-col md:flex-row justify-between gap-7 mt-10">
              <li className="flex-1 aspect-square ">
                <BenefitCard header="Certificate" icon="/sertifikat.webp"></BenefitCard>
              </li>
              <li className="flex-1 aspect-square">
                <BenefitCard header="Connection" icon="/relasi.webp"></BenefitCard>
              </li>
              <li className="flex-1 aspect-square">
                <BenefitCard header="Improve Skills" icon="/improve-skill.webp"></BenefitCard>
              </li>
            </ul>
          </Container>
        </section>

        {/* <section className="pt-20"> */}
        {/*   <Container> */}
        {/*     <CompetitionTitle className="uppercase mb-10">Total Prize</CompetitionTitle> */}
        {/*       <div className="rounded-2xl" style={{ */}
        {/*         boxShadow: "0 0 96px rgba(240,41,166,.2)" */}
        {/*       }}> */}
        {/*         <div className="flex justify-center items-center py-10 rounded-2xl bg-[#020031]" style={{ */}
        {/*           boxShadow: "inset 0 0 0 2px rgba(217,217,217,.2)" */}
        {/*         }}> */}
        {/*           <h3 className="font-[Krona_One] text-2xl md:text-6xl uppercase">{competitionPageData.totalPrice}</h3> */}
        {/*         </div> */}
        {/*       </div> */}
        {/*   </Container> */}
        {/* </section> */}
      </div>
      <Footer></Footer>
    </>
  )
}


const DiscordSession = () => {
  return (
    <section className="pt-25 pb-10">
      <Container>
        <div className="rounded-2xl" style={{
          boxShadow: "0 0 64px rgba(217,217,217,.2)"
        }}>
          <div className="flex justify-between items-center px-7 py-10 md:py-17 rounded-2xl bg-[#020031]" style={{
            boxShadow: "inset 0 0 0 2px rgba(217,217,217,.2)"
          }}>
            <h3 className="font-[Krona_One] flex-1 text-sm md:text-4xl uppercase">Join Our Discord</h3>
            <div>
              logo discord
            </div>
          </div>
        </div>
      </Container>
    </section>
  )
}
