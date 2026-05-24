import { TimelineItem } from "@/components/fragments/Timeline"
import CompetitionPageLayout, { CompetitionPageData } from "@/components/layouts/CompetitionPageLayout"

const timelines: TimelineItem[] = [
  {
    date: "1-24 Agustus 2025",
    title: "Registrasi Peserta",
    description: "hello hello hello"
  },
  {
    date: "24 Agustus 2025",
    title: "Batas Pengumpulan Karya",
    description: "hello hello hello"
  },
  {
    date: "10 September 2025",
    title: "Pengumuman Finalis UI/UX",
    description: "hello hello hello"
  },
  {
    date: "12 September 2025",
    title: "Technical Meeting Final UI/UX",
    description: "hello hello hello"
  },
  {
    date: "20 September 2025",
    title: "Presentasi Final UI/UX",
    description: "hello hello hello"
  },
  {
    date: "28 September 2025",
    title: "Pengumuman Pemenang dan Awarding",
    description: "hello hello hello"
  },
]

const competitionPageData = {
  title: "UI/UX Competition",
  icon: "/uiux-icon.webp",
  description: "Lomba UI/UX Design Veternity 2025 adalah ajang kompetisi bagi mahasiswa dari seluruh Indonesia untuk menunjukkan kreativitas, ketajaman analisis, dan kemampuan merancang pengalaman pengguna (user experience) yang efektif serta antarmuka pengguna (user interface) yang menarik. Dalam kompetisi ini, peserta ditantang untuk menyelesaikan studi kasus desain digital berdasarkan permasalahan nyata dengan pendekatan desain yang berorientasi pada pengguna. Peserta akan diuji dalam aspek pemahaman kebutuhan pengguna, alur interaksi, desain visual, serta presentasi solusi.",
  guidebookLink: "https://drive.google.com/file/d/1I3SpfCzJcJZboBwd_QozpbIPdjICn9X6/view?usp=drive_link",
  informations: ["Satu tim maksimal 3 anggota", "Tim harus berada satu institusi yang sama", "Biaya Pendaftaran Rp 60.000"],
  timelines: timelines,
  benefits: ["", "", ""],
  totalPrice: "RP 10.000.000"
}

export default function UIUXPage() {
  return (
    <CompetitionPageLayout competitionPageData={competitionPageData} />
  )
}
