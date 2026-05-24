import { GradientButton, PrimaryButton } from "@/components/elements/Button"
import { BenefitCard, InformationCard } from "@/components/elements/Card"
import { CompetitionTitle } from "@/components/elements/Typography"
import Footer from "@/components/fragments/Footer"
import { Timeline, TimelineItem } from "@/components/fragments/Timeline"
import CompetitionPageLayout, { CompetitionPageData } from "@/components/layouts/CompetitionPageLayout"
import Container from "@/components/layouts/Container"

const timelines: TimelineItem[] = [
  {
    date: "1-24 Agustus 2025",
    title: "Registrasi Peserta",
    description: "hello hello hello"
  },
  {
    date: "3 September 2025",
    title: "Techincal Meeting Competitive Programming",
    description: "hello hello hello"
  },
  {
    date: "6 September 2025",
    title: "Warm Up Competitive Programming",
    description: "hello hello hello"
  },
  {
    date: "7 September 2025",
    title: "Penyisihan Competitive Programming",
    description: "hello hello hello"
  },
  {
    date: "13 September 2025",
    title: "Pengumuman Finalis Competitive Programming",
    description: "hello hello hello"
  },
  {
    date: "21 September 2025",
    title: "Final Competitive Programming",
    description: "hello hello hello"
  },
  {
    date: "28 September 2025",
    title: "Pengumuman Pemenang & Awarding",
    description: "hello hello hello"
  },
]

const competitionPageData = {
  title: "Competition Programming",
  icon: "/cp-icon.webp",
  description: "Lomba Competitive Programming Veternity 2025 merupakan ajang adu kecerdasan logika, algoritma, dan keterampilan pemrograman bagi mahasiswa dari seluruh Indonesia. Melalui kompetisi ini, peserta akan diuji kemampuannya dalam menyelesaikan berbagai persoalan komputasi secara efisien dan akurat dalam batasan waktu dan sumber daya tertentu. Kompetisi ini terbuka bagi mahasiswa aktif jenjang D3, D4, dan S1, baik dari perguruan tinggi negeri maupun swasta. Dalam perlombaan ini, peserta ditantang untuk menyusun solusi program yang optimal menggunakan bahasa pemrograman C, C++, Java, atau Python.",
  guidebookLink: "https://drive.google.com/file/d/1QzZt6SiElq4Zl-Bi7xT6gd7srsi9pR8g/view?usp=drive_link",
  informations: ["Satu tim maksimal 3 anggota", "Tim harus berada satu institusi yang sama", "Biaya Pendaftaran Rp 60.000"],
  timelines: timelines,
  benefits: ["", "", ""],
  totalPrice: "RP.10.000.000"
}

export default function CompetitionProgrammingPage() {
  return (
    <CompetitionPageLayout competitionPageData={competitionPageData}></CompetitionPageLayout>
  )
}
