import Footer from "@/components/fragments/Footer"
import { GradientButton, PrimaryButton } from "@/components/elements/Button"
import CompetitionCard from "@/components/fragments/CompetitionCard"
import Container from "@/components/layouts/Container"
import { SectionTitle } from "@/components/elements/Typography"
import GradientCard from "@/components/elements/GradientCard"
import { Timeline, TimelineItem } from "@/components/fragments/Timeline"
import Image from "next/image"

const timelines: TimelineItem[] = [
  {
    date: "1-24 Agustus 2025",
    title: "Registrasi Peserta",
    description: "hello hello hello"
  },
  {
    date: "3 September 2025",
    title: "Pertemuan teknis Competitive Programming",
    description: "hello hello hello"
  },
  {
    date: "6 September 2025",
    title: "Simulasi Competitive Programming",
    description: "hello hello hello"
  },
  {
    date: "7 September 2025",
    title: "Penyisihan Competitive Programming",
    description: "hello hello hello"
  },
  {
    date: "10 September 2025",
    title: "Pengumuman Final UI/UX Design",
    description: "hello hello hello"
  },
  {
    date: "12 September 2025",
    title: "Pertemuan Teknis UI/UX Design",
    description: "hello hello hello"
  },
  {
    date: "13 September 2025",
    title: "Pengumuman Final Competitive Programming",
    description: "hello hello hello"
  },
  {
    date: "20 September 2025",
    title: "Presentasi Final UI/UX Design dan Simulasi Competitive Programming",
    description: "hello hello hello"
  },
  {
    date: "21 September 2025",
    title: "Final Competitive Programming",
    description: "hello hello hello"
  },
  {
    date: "28 September 2025",
    title: "Pengumuman Pemenang serta Awarding UI/UX Design dan Competitive Programming",
    description: "hello hello hello"
  },
]

export default function Home() {
  return (
    <main className="relative overflow-x-hidden">
      <Image className="absolute -z-1 -left-[10%] -top-[150px]" src="/ellipse/red-ellipse.svg" alt="" height={737} width={734} />
      <Image className="absolute -z-1 top-[2300px] md:top-[30%] -left-[20%]" src="/ellipse/blue-ellipse.svg" alt="" height={469} width={1042} />

      <Image className="absolute -z-1 top-[8%] right-0" src="/ellipse/ellipse-10.svg" alt="" height={800} width={800} />
      <Image className="absolute -z-1 top-[6%] -right-[15%]" src="/ellipse/ellipse-15.svg" alt="" height={800} width={800} />

      <Image className="absolute -z-1 top-[85%] right-[10%]" src="/ellipse/ellipse-13.svg" alt="" height={500} width={500} />
      <Image className="absolute -z-1 top-[82%] right-[8%]" src="/ellipse/ellipse-14.svg" alt="" height={690} width={675} />
      <HeroSection />
      <CompetitionSection />
      <TimelineSection />
      <TotalPriceSection />
      <Footer />
    </main>
  );
}

const HeroSection = () => {
  return (
    <Container className="">
      <section className="flex flex-col items-center gap-7 md:gap-10 py-25">
        <SectionTitle>DESIGNING FUTURES<br />CODING ETERNITY</SectionTitle>
        <p className="text-center text-xs md:text-base font-[Amiko]">Veternity 2025 mempersembahkan dua kompetisi utama untuk mahasiswa Indonesia: Competitive Programming dan UI/UX Competition. Di ajang ini, kamu akan diuji untuk menyelesaikan tantangan coding yang menuntut kecepatan, strategi, dan efisiensi. Ada juga ruang bagi kreativitas dalam  merancang solusi digital di studi kasus nyata yang berfokus pada pengalaman pengguna. Jadilah bagian dari masa depan, dimana baris kode dan desain bisa menciptakan solusi berdampak nyata.
          Siap membawa masa depan melalui baris kode dan desain?</p>
        <div className="flex justify-center">
          <GradientButton href="/auth/register" className="">Register Now</GradientButton>
        </div>
      </section>
    </Container>
  )
}

const CompetitionSection = () => {
  return (
    <Container className="">
      <section className="py-20">
        <SectionTitle>Competitions</SectionTitle>
        <ul className="flex items-stretch flex-col md:flex-row justify-center gap-15 mt-7">
          <li className="flex-1">
            <CompetitionCard className="">
              <CompetitionCard.Header>Competitive<br />Programming</CompetitionCard.Header>
              <CompetitionCard.Body>Lomba Competitive Programming Veternity 2025 merupakan ajang adu kecerdasan logika, algoritma, dan keterampilan pemrograman bagi mahasiswa dari seluruh Indonesia. Melalui kompetisi ini, peserta akan diuji kemampuannya dalam menyelesaikan berbagai persoalan komputasi secara efisien dan akurat dalam batasan waktu dan sumber daya tertentu. Kompetisi ini terbuka bagi mahasiswa aktif jenjang D3, D4, dan S1, baik dari perguruan tinggi negeri maupun swasta. Dalam perlombaan ini, peserta ditantang untuk menyusun solusi program yang optimal menggunakan bahasa pemrograman C, C++, Java, atau Python.
              </CompetitionCard.Body>
              <CompetitionCard.Footer><PrimaryButton className="" href="/competition/competitive-programming">Detail</PrimaryButton></CompetitionCard.Footer>
            </CompetitionCard>
          </li>
          <li className="flex-1">
            <CompetitionCard className="">
              <CompetitionCard.Header>UI/UX Competition</CompetitionCard.Header>
              <CompetitionCard.Body>UI/UX COMPETITION Veternity 2025 adalah kompetisi desain antarmuka dan pengalaman pengguna (User Interface/User Experience) yang diselenggarakan oleh HIMPUNAN MAHASISWA TEKNIK INFORMATIKA UPN Veteran Yogyakarta untuk mengasah kreativitas, kolaborasi, dan solusi teknologi berbasis dampak sosial. Lomba ini terbuka bagi mahasiswa aktif D3/D4/S1 seluruh Indonesia. Peserta ditantang untuk menciptakan solusi digital berbasis mobile yang tidak hanya estetis, tetapi juga memprioritaskan kebutuhan pengguna, inklusivitas dan keberlanjutan.</CompetitionCard.Body>
              <CompetitionCard.Footer><PrimaryButton href="/competition/uiux">Detail</PrimaryButton></CompetitionCard.Footer>
            </CompetitionCard>
          </li>
        </ul>
      </section>
    </Container>
  )
}

const TimelineSection = () => {
  return (
    <Container className="">
      <section className="py-20">
        <SectionTitle>Timeline</SectionTitle>
        <Timeline>
          {timelines.map((timeline, index) => {
            return <Timeline.Item key={index} index={index} timelineItem={timeline}></Timeline.Item>
          })}
        </Timeline>
      </section>
    </Container>
  )
}

const ContactUsSection = () => {
  return (
    <Container className="">
      <section className="my-20">
        <SectionTitle>Contact Us</SectionTitle>
        <GradientCard className="">
          <div className="flex flex-col items-center w-full gap-5 mx-auto font-[Amiko]">
            <p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Duis nunc lectus, fermentum nec tristique sed, accumsan sit amet lorem. Sed sit amet commodo eros. Curabitur laoreet cursus dui, sit amet sagittis ex pulvinar in. Curabitur mattis feugiat erat, sagittis hendrerit orci dapibus sed. Sed eu malesuada turpis. </p>
            <PrimaryButton className="" href="/">Contact Us</PrimaryButton>
          </div>
        </GradientCard>
      </section>
    </Container>
  )
}

const SponsorshipSection = () => {
  return (
    <Container className="">
      <section className="py-20">
        <SectionTitle>Our Sponsorship</SectionTitle>
        <GradientCard className="">hello</GradientCard>
      </section>
    </Container>
  )
}

const TotalPriceSection = () => {
  return (
    <section className="py-20">
      <Container>
        <SectionTitle>Total Prize</SectionTitle>
        <div className="rounded-2xl" style={{
          boxShadow: "0 0 96px rgba(240,41,166,.2)"
        }}>
          <div className="flex justify-center items-center py-10 rounded-2xl bg-[#020031]" style={{
            boxShadow: "inset 0 0 0 2px rgba(217,217,217,.2)"
          }}>
            <h4 className="mr-5 font-[Krona_One] text-lg md:text-xl">Up To</h4>
            <h3 className="font-[Krona_One] text-xl md:text-2xl md:text-6xl uppercase">Rp 5.000.000</h3>
          </div>
        </div>
      </Container>
    </section>
  )
}
