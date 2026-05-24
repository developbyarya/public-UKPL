export enum FAQType {
  ALL = 'ALL',
  GENERAL = 'GENERAL',
  UIUX = 'UI/UX',
  CP = 'CP',
}

export type FAQItem = {
  question: string,
  answer: string
}

export default class FAQRepository {
  private static instance: FAQRepository | null = null;
  private uiux: FAQItem[];
  private cp: FAQItem[];
  private general: FAQItem[];
  private all: FAQItem[] | null = null;

  private constructor() {
    this.uiux = [
      {
        question: "Boleh ikut lebih dari satu tim atau kirim lebih dari satu karya?",
        answer: "Tidak. Setiap peserta hanya boleh tergabung dalam satu tim dan mengirimkan satu karya terbaik."
      },
      {
        question: "Apakah karya harus orisinil?",
        answer: "Ya. Karya harus orisinil, belum pernah memenangkan lomba sejenis, dan tidak mengandung unsur SARA, pornografi, kekerasan, atau pelanggaran hak cipta."
      },
      {
        question: "Apakah ada tema yang harus diikuti?",
        answer: "Ya. Karya wajib sesuai dengan tema yang telah ditentukan oleh panitia. Tema lomba dapat dibaca di buku pedoman UI/UX."
      },
      {
        question: "Apakah presentasi dilakukan secara online atau offline?",
        answer: "Presentasi atau sesi penjurian dilakukan secara online (daring), dan peserta wajib menyalakan kamera (on-cam)."
      },
      {
        question: "Jika ada kendala internet saat presentasi, apakah akan diberikan toleransi?",
        answer: "Panitia tidak bertanggung jawab atas kendala teknis dari pihak peserta. Oleh karena itu, pastikan koneksi dan perangkat dalam kondisi prima."
      },
      {
        question: "Apakah karya saya akan digunakan oleh panitia?",
        answer: "Panitia berhak menggunakan karya dan dokumentasi peserta untuk keperluan publikasi kegiatan Veternity 2025."
      },
      {
        question: "Apa yang terjadi jika melanggar aturan lomba?",
        answer: "Peserta dapat dikenai diskualifikasi jika terbukti melakukan kecurangan atau melanggar ketentuan lomba seperti pada poin 4 Pelanggaran dan Sanksi."
      },
      {
        question: "Apakah keputusan juri bisa diganggu gugat?",
        answer: "Tidak. Semua keputusan juri dan panitia bersifat mutlak dan tidak dapat diganggu gugat."
      },
      {
        question: "Apakah desain harus dalam bentuk aplikasi yang fungsional (coding)?",
        answer: "Tidak harus. Fokus lomba ini adalah pada desain UI/UX berbasis mobile. Cukup dalam bentuk prototype interaktif (misal via Figma) yang menunjukkan alur dan pengalaman pengguna."
      }
    ]

    this.general = [
      {
        question: "Berapa biaya pendaftaran dan bagaimana cara pembayarannya?",
        answer: "Biaya pendaftaran sebesar Rp60.000,00 per tim. Pembayaran dilakukan sesuai petunjuk panitia dan wajib mengunggah bukti pembayaran melalui sistem/formulir yang disediakan."
      },
      {
        question: "Apakah peserta wajib hadir di semua sesi lomba?",
        answer: "Ya. Peserta wajib mengikuti seluruh rangkaian lomba, termasuk technical meeting, presentasi, dan tahapan evaluasi lainnya."
      },
      {
        question: "Bagaimana jika ada anggota tim yang ingin digantikan setelah mendaftar?",
        answer: "Tidak diperbolehkan. Peserta tidak boleh berpindah tim atau digantikan selama kompetisi berlangsung."
      },
      {
        question: "Siapa saja yang boleh ikut lomba ini?",
        answer: "Peserta adalah mahasiswa aktif D3/D4/S1 dari perguruan tinggi negeri atau swasta seluruh Indonesia, dibuktikan dengan Kartu Tanda Mahasiswa (KTM)."
      },
      {
        question: "Apakah boleh lintas jurusan atau fakultas dalam satu tim?",
        answer: "Ya, selama semua anggota berasal dari institusi (kampus) yang sama, boleh berasal dari jurusan/program studi yang berbeda."
      },
      {
        question: "Apakah boleh satu universitas mengirimkan lebih dari satu tim?",
        answer: "Boleh, tidak ada batasan jumlah tim dari satu institusi selama seluruh tim memenuhi persyaratan."
      },
      {
        question: "Bolehkah satu peserta mengikuti dua cabang lomba di Veternity 2025?",
        answer: "Boleh, selama jadwal antar lomba tidak berbenturan. Namun, satu peserta hanya diperbolehkan bergabung dalam satu tim di setiap cabang kompetisi."
      },
      {
        question: "Apakah peserta boleh berasal dari jurusan non-Teknik Informatika?",
        answer: "Boleh. Selama peserta adalah mahasiswa aktif D3/D4/S1 dari perguruan tinggi di Indonesia, jurusan tidak dibatasi."
      },
      {
        question: "Apakah ada sertifikat untuk peserta?",
        answer: "Ya, seluruh peserta yang mengikuti lomba akan mendapatkan sertifikat elektronik. Finalis dan juara akan mendapatkan sertifikat khusus."
      },
    ]

    this.cp = [
      {
        question: "Apakah warm up wajib diikuti?",
        answer: "Tidak wajib, namun sangat disarankan untuk menghindari kendala teknis saat babak penyisihan dan memastikan familiaritas sistem."
      },
      {
        question: "Apakah panitia menyediakan laptop atau perangkat untuk lomba?",
        answer: "Tidak. Seluruh babak dilaksanakan online, dan peserta harus menggunakan perangkat pribadi masing-masing."
      },
      {
        question: "Apakah peserta boleh menggunakan IDE seperti Code::Blocks, PyCharm, atau VSCode selama lomba?",
        answer: "Boleh, selama tidak melanggar ketentuan (tidak mengakses internet selain dokumentasi resmi, tidak menjalankan tools otomatis)."
      },
      {
        question: "Apakah diperbolehkan menggunakan library tambahan (non-standar)?",
        answer: "Tidak. Hanya diperbolehkan menggunakan library standar dari bahasa yang digunakan."
      },
      {
        question: "Bolehkah peserta mengakses internet saat lomba berlangsung?",
        answer: "Tidak diperbolehkan kecuali untuk mengakses dokumentasi resmi bahasa pemrograman."
      },
      {
        question: "Apakah peserta boleh menggunakan tools AI seperti ChatGPT, Copilot, atau sejenisnya?",
        answer: "Tidak. Penggunaan AI tools selama perlombaan merupakan bentuk kecurangan dan akan dikenakan sanksi diskualifikasi."
      },
      {
        question: "Apakah jenis soal hanya “batch”, atau ada “interactive” juga?",
        answer: "Bisa keduanya. Jenis soal akan diinformasikan dalam masing-masing deskripsi soal."
      },
      {
        question: "Apakah semua soal memiliki contoh input/output?",
        answer: "Ya. Setiap soal akan disertai contoh input dan output sebagai referensi format."
      },
      {
        question: "Apa saja hasil evaluasi yang mungkin diberikan setelah submit kode?",
        answer: "Accepted, Compile Error, Wrong Answer, Runtime Error, Time Limit Exceeded, No Output, Output Limit, atau Too Late."
      },
      {
        question: "Bagaimana sistem penilaian skor dan ranking?",
        answer: "Berdasarkan jumlah Accepted terbanyak, penalti waktu terkecil, dan waktu pengumpulan Accepted terakhir yang tercepat."
      },
      {
        question: "Bagaimana jika dua tim mengumpulkan kode dengan struktur mirip?",
        answer: "Jika tingkat kemiripan kode >80%, maka kedua tim akan didiskualifikasi karena dianggap plagiarisme."
      },
      {
        question: "Apakah final dilakukan secara online atau offline?",
        answer: "Final dilakukan secara online, namun dengan pemantauan ketat melalui Zoom."
      },
      {
        question: "Apakah peserta wajib mengaktifkan kamera saat final?",
        answer: "Peserta tidak wajib mengaktifkan kamera, tetapi wajib share screen secara full screen selama final berlangsung."
      },
      {
        question: "Apakah diperbolehkan berbicara selama final?",
        answer: "Tidak, kecuali untuk klarifikasi teknis dengan panitia. Komunikasi antar tim dilakukan secara tertutup dan tidak mengganggu tim lain."
      }
    ]
  }

  public getAll(): FAQItem[] {
    if (this.all == null) {
      this.all = [...this.general, ...this.uiux, ...this.cp]
    }
    return this.all;
  }

  public query(faqType: FAQType, searchKeyword: String = ""): FAQItem[] {
    let data: FAQItem[] = [];

    switch (faqType) {
      case FAQType.CP:
        data = this.cp;
        break;
      case FAQType.UIUX:
        data = this.uiux;
        break;
      case FAQType.GENERAL:
        data = this.general;
        break;
      default:
        data = this.getAll();
    }

    data = this.filterByKeyword(data, searchKeyword);
    return data;
  }

  public static getInstance(): FAQRepository {
    if (!FAQRepository.instance) {
      FAQRepository.instance = new FAQRepository();
    }
    return FAQRepository.instance;
  }

  private filterByKeyword(faqs: FAQItem[], keyword: String): FAQItem[] {
    if (keyword == "") {
      return faqs;
    }
    return faqs.filter((faq) =>
      (faq.question + faq.answer).toLowerCase().includes(keyword.toLowerCase())
    )
  }
}
