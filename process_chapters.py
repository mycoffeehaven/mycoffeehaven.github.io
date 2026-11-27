import os
import glob
import re
import json
from pypdf import PdfReader

# Chapter meta definition
METADATA = [
    {
        "num": 1,
        "title": "Awal dari Rasa",
        "pov": "Rei",
        "badge": "Tersedia",
        "synopsis": "Pagi pertama Rei bertemu Arletta di Bakoel Koffie. Tidak ada yang istimewa, hanya pesanan latte panas tanpa gula, senyum yang sebentar, dan tatapan yang tersisa sedikit lebih lama dari yang seharusnya. Tapi bagi Rei, ada sesuatu yang seperti gema dari masa lalu."
    },
    {
        "num": 2,
        "title": "Kenangan yang Mengendap",
        "pov": "Arletta",
        "badge": "Tersedia",
        "synopsis": "Arletta tidak bisa berhenti memikirkan tatapan itu. Rei tidak bisa berhenti menunggu bunyi derit pintu. Di antara obrolan singkat, kopi yang lebih creamy dari biasanya, dan sentuhan tak sengaja yang membekas, sesuatu mulai bergerak dari tempat yang belum sempat mereka sadari."
    },
    {
        "num": 3,
        "title": "Rasa yang Belum Bernama",
        "pov": "Arletta & Rei",
        "badge": "Tersedia",
        "synopsis": "Sabtu tanpa rencana, Pak Jatmiko yang iseng menyuruh Rei cuti, dan dua ayunan kosong di taman dekat Cikini. Mereka berjalan, mengobrol tentang hal-hal yang sederhana, tapi dalam kesederhanaan itu, ada sesuatu yang mulai menemukan namanya."
    },
    {
        "num": 4,
        "title": "Minggu yang Tak Direncanakan",
        "pov": "Arletta & Rei",
        "badge": "Tersedia",
        "synopsis": "Arletta terbangun di Minggu pagi tanpa rencana. Tiba-tiba Winda datang dan mengajaknya sarapan ke kafe. Di sana, Rei tanpa sengaja lupa membawakan croissant pesanan Winda, kelupaan kecil yang membuat mereka semua tertawa dan mendekat."
    },
    {
        "num": 5,
        "title": "Rasa yang Mulai Tumbuh",
        "pov": "Arletta",
        "badge": "Tersedia",
        "synopsis": "Rei dan Arletta mulai saling memperhatikan dengan cara yang berbeda. Di tengah hujan sore yang tak terduga, Rei mengantarkan Arletta pulang. Dan di depan apartemennya, tanpa rencana, ia memberanikan diri untuk mengajak kencan."
    },
    {
        "num": 6,
        "title": "Menanti Hari yang Dijanjikan",
        "pov": "Arletta",
        "badge": "Tersedia",
        "synopsis": "Malam sebelum kencan, Arletta kebingungan memilih baju, sementara Rei membolak-balik lemarinya dengan gugup. Pagi harinya, mereka sama-sama datang terlalu cepat ke taman tempat janjian, terlalu bersemangat, terlalu gugup, dan saling menggenggam tangan."
    },
    {
        "num": 7,
        "title": "Langkah Demi Langkah",
        "pov": "Arletta & Rei",
        "badge": "Tersedia",
        "synopsis": "Kencan pertama yang berjalan persis seperti yang mereka butuhkan. Dari genggaman tangan di taman, sarapan soto di warung kecil, menemukan buku tua, hingga es krim di bangku taman saat matahari mulai condong. Diam pun terasa penuh makna."
    },
    {
        "num": 8,
        "title": "Salah Paham",
        "pov": "Rei",
        "badge": "Tersedia",
        "synopsis": "Seorang perempuan cantik datang ke kafe dan duduk terlalu dekat dengan Rei. Arletta yang melihat dari pintu langsung cemburu dan menarik tangan perempuan itu. Ternyata dia adalah Kak Sari, kakaknya Rei. Momen cemburu yang membuka mata keduanya."
    },
    {
        "num": 9,
        "title": "Tiga Hari Tanpa Nama",
        "pov": "Rei",
        "badge": "Tersedia",
        "synopsis": "Arletta tidak muncul tiga hari. Rei mengirim pesan dan menelepon tanpa balasan. Khawatir, ia nekat datang ke apartemen Arletta, hampir diusir satpam, dan menemukan Arletta terbaring demam tinggi. Rei pun merawatnya sepanjang malam."
    },
    {
        "num": 10,
        "title": "Di Antara Rintik dan Dekap",
        "pov": "Rei",
        "badge": "Tersedia",
        "synopsis": "Rei terjebak hujan deras dan menginap di apartemen Arletta. Ia merapikan kamar, memasak bubur hangat, dan menyuapi Arletta yang lemas. Kehangatan yang tulus membuat perasaan mereka semakin dalam tak terbendung."
    },
    {
        "num": 11,
        "title": "Riak-riak Kecil",
        "pov": "Arletta",
        "badge": "Tersedia",
        "synopsis": "Winda mulai bersikap aneh dan menjauh dari Arletta. Sementara itu, Rei menghadapi interogasi keluarga di rumah. Pak Jatmiko memberikan wejangan berharga: jika kamu menyayangi seseorang, tunjukkanlah dengan sungguh-sungguh."
    },
    {
        "num": 12,
        "title": "Secangkir Kenangan di Kala Hujan",
        "pov": "Arletta",
        "badge": "Tersedia",
        "synopsis": "Di tengah hujan sore di kedai, Pak Jatmiko bernostalgia tentang anak kecil yang tersesat di Stasiun Cikini bertahun-tahun lalu. Rei menimpali cerita tentang gadis menangis yang ia belikan kopi. Arletta membeku saat mendengar setiap detailnya."
    },
    {
        "num": 13,
        "title": "Hal-Hal yang Tak Terucap",
        "pov": "Arletta",
        "badge": "Tersedia",
        "synopsis": "Arletta mulai menghubungkan kepingan puzzle masa lalu dan perubahan sikap Rei. Di rumah, seluruh keluarga Rei ikut heboh saat menyadari Rei sedang jatuh cinta habis-habisan pada seorang perempuan."
    },
    {
        "num": 14,
        "title": "Sebelum Hari Dimulai",
        "pov": "Winda",
        "badge": "Tersedia",
        "synopsis": "Sorotan dari sudut pandang Winda. Perjalanan pagi menguak awal pertemuan mereka enam tahun lalu di Stasiun Senen ketika Winda menyelamatkan Arletta. Winda mungkin sosok periang dan heboh, tapi kesetiaannya pada Arletta tiada tara."
    },
    {
        "num": 15,
        "title": "Seekor Kucing dan Dua Wanita",
        "pov": "Arletta",
        "badge": "Tersedia",
        "synopsis": "Rei menyelamatkan seekor anak kucing liar di depan kafe. Winda yang gemas ikut mengelus dan tanpa sengaja menggoda Rei. Arletta yang mengamati dari dekat merasa dadanya terbakar api cemburu, dan akhirnya mengakui bahwa ia telah jatuh cinta sejatuh-jatuhnya."
    },
    {
        "num": 16,
        "title": "Dalam Setiap Kata Selamat Tinggal",
        "pov": "Rei",
        "badge": "Tersedia",
        "synopsis": "Rei terbangun dengan rasa takut kehilangan yang membayangi. Di tempat lain, Arletta merasakan kerinduan yang mendalam. Di stasiun kereta di bawah temaram lampu kota, sebuah percakapan membuka lembaran baru keberanian mereka."
    },
    {
        "num": 17,
        "title": "Sebelum Semuanya Berantakan",
        "pov": "Arletta",
        "badge": "Tersedia",
        "synopsis": "Kilas balik Menteng tahun 2004. Aroma kopi buatan Ayah di pagi hari yang hangat, sebelum takdir merenggut kebahagiaan keluarga Arletta. Kenangan masa kecil yang mengungkap mengapa secangkir kopi dan Bakoel Koffie begitu berarti dalam hidupnya."
    },
    {
        "num": 18,
        "title": "Retak dari Dalam",
        "pov": "Rei & Arletta",
        "badge": "Tersedia",
        "synopsis": "Dua hari menghilang karena ketakutan masa lalu, Arletta kembali ke Bakoel Koffie di tengah hujan deras. Di balik secangkir latte panas, rahasia Stasiun Cikini enam tahun lalu akhirnya terungkap, meruntuhkan tembok pertahanan yang retak dari dalam."
    },
    {
        "num": 19,
        "title": "Memilih untuk Percaya",
        "pov": "Rei & Arletta",
        "badge": "Segera",
        "synopsis": "Di antara keraguan dan rasa sakit lama, mereka dihadapkan pada pilihan: mundur ke tempat aman atau melangkah bersama menyongsong esok."
    },
    {
        "num": 20,
        "title": "Aroma yang Tersisa",
        "pov": "Rei & Arletta",
        "badge": "Segera",
        "synopsis": "Bab penutup perjalanan cinta Rei dan Arletta. Karena pada akhirnya, seperti aroma kopi yang pekat, kenangan terindah akan selalu menetap di hati."
    }
]

def clean_paragraphs(pdf_path):
    reader = PdfReader(pdf_path)
    all_lines = []
    for page in reader.pages:
        txt = page.extract_text() or ''
        for line in txt.splitlines():
            all_lines.append(line.rstrip())

    paragraphs = []
    current_para = []
    header_passed = False

    for line in all_lines:
        trimmed = line.strip()
        if not trimmed:
            if current_para:
                paragraphs.append(' '.join(current_para))
                current_para = []
            continue

        # Skip leading Bab X or POV header lines
        if not header_passed:
            lower = trimmed.lower()
            if (lower.startswith('bab ') or lower.startswith('pov ') or lower.startswith('bagian ')) and len(trimmed) < 40:
                continue
            else:
                header_passed = True

        # Dialogue quote start indicates new paragraph if current para ends with punctuation
        starts_dialogue = trimmed[0] in ['\u201c', '\"', '\u2014', '-']
        ends_sentence = current_para and current_para[-1][-1] in ['.', '!', '?', '\u201d', '\"', ':', ';']

        if current_para and starts_dialogue and ends_sentence:
            paragraphs.append(' '.join(current_para))
            current_para = [trimmed]
        else:
            current_para.append(trimmed)

    if current_para:
        paragraphs.append(' '.join(current_para))

    # Clean typography
    cleaned = []
    for p in paragraphs:
        p_clean = re.sub(r'\s+', ' ', p).strip()
        p_clean = re.sub(r'(\w+)\s*-\s*(\w+)', r'\1-\2', p_clean)
        if p_clean:
            cleaned.append(p_clean)
    return cleaned

chapters_output = []
for meta in METADATA:
    num = meta["num"]
    pdf_file = f"drafts/aroma_kopi_rasa_kenangan_bab{num}.pdf"
    available = os.path.exists(pdf_file)
    paragraphs = []
    word_count = 0
    read_time = 0
    pages = 0

    if available:
        paragraphs = clean_paragraphs(pdf_file)
        full_text = ' '.join(paragraphs)
        word_count = len(full_text.split())
        read_time = max(2, round(word_count / 180))
        reader = PdfReader(pdf_file)
        pages = len(reader.pages)

    chapter_data = {
        "num": num,
        "title": meta["title"],
        "pov": meta["pov"],
        "available": available,
        "badge": meta["badge"] if available else "Segera Hadir",
        "synopsis": meta["synopsis"],
        "pages": pages,
        "wordCount": word_count,
        "readTime": read_time,
        "pdfFile": pdf_file if available else None,
        "paragraphs": paragraphs
    }
    chapters_output.append(chapter_data)

# Write out to assets/js/chapters-data.js
output_js = """// Data Bab Novel 'Aroma Kopi, Rasa Kenangan'
// Single source of truth untuk daftar bab, preview, teks pembaca web, dan profil tokoh

const NOVEL_INFO = {
  title: "Aroma Kopi, Rasa Kenangan",
  subtitle: "Sebuah Novel Romance Slice of Life",
  author: "Muhamad Farel Rizky Akbar",
  authorShort: "Muhamad Farel",
  email: "mycoffeehaven@gmail.com",
  location: "Jakarta, Indonesia",
  totalChaptersPlanned: 20,
  totalChaptersAvailable: 18,
  completionPercent: 90,
  genre: "Romance · Slice of Life · Slow Burn",
  tagline: "Kadang, yang datang paling pelan justru tinggal paling lama di hati.",
  synopsis: "Sebuah kafe tua di Cikini. Seorang barista yang menyimpan kenangan enam tahun lalu. Seorang wanita yang belum menyadari siapa sosok di hadapannya. Dan secangkir kopi hangat yang mempertemukan keduanya kembali, perlahan, tanpa tergesa.",
  timeline: [
    {
      year: "2004",
      title: "Aroma Kopi Menteng",
      desc: "Masa kecil Arletta di Menteng yang penuh kehangatan aroma kopi seduhan Ayah, sebelum perpisahan dan kehilangan membekaskan luka."
    },
    {
      year: "6 Tahun Lalu",
      title: "Hujan di Stasiun Cikini",
      desc: "Seorang bocah bernama Rei membelikan secangkir kopi hangat untuk seorang gadis yang menangis tersedu di peron stasiun. Kenangan itu terpatri selamanya."
    },
    {
      year: "Kini",
      title: "Bakoel Koffie Cikini",
      desc: "Rei kini barista handal di bawah bimbingan Pak Jatmiko. Pintu berderit, dan Arletta melangkah masuk memesan latte tanpa gula. Hanya satu yang ingat."
    },
    {
      year: "Perjalanan",
      title: "Rasa yang Menemukan Jalannya",
      desc: "Melalui kencan tak terduga, salah paham dengan Kak Sari, rawatan di malam demam, hingga anak kucing kafe, mereka belajar arti saling memiliki."
    }
  ],
  characters: [
    {
      id: "rei",
      name: "Rei",
      initial: "R",
      image: "assets/images/characters/rei.jpg",
      role: "Tokoh Utama",
      age: "19 Tahun",
      profession: "Barista di Bakoel Koffie",
      personality: "Pendiam, Observatif, Tulus, Empatik (INFJ)",
      color: "#8B5A2B",
      quote: "Bagi Rei, menyeduh kopi bukan sekadar menuang air panas. Itu cara bicara tanpa perlu banyak kata.",
      bio: "Pemuda pendiam yang tumbuh besar di balik mesin kopi tua milik Pak Jatmiko. Di balik senyum tipis dan ketenangannya, ia menyimpan rapat satu kenangan tentang hujan di stasiun dan seorang kakak perempuan yang menangis enam tahun silam.",
      tags: ["Barista Handal", "Penyayang", "Setia", "Peka"]
    },
    {
      id: "arletta",
      name: "Arletta",
      initial: "A",
      image: "assets/images/characters/arletta.jpg",
      role: "Tokoh Utama",
      age: "24 Tahun",
      profession: "Junior Data Analyst & Pekerja Kantoran",
      personality: "Mandiri, Elegan, Berhati Lembut, Penyuka Kopi",
      color: "#C59A45",
      quote: "Ia terbiasa menahan banyak hal sendirian, sampai sebuah cangkir latte hangat membuatnya merasa didengar.",
      bio: "Wanita karier yang hidupnya tampak rapi dan mandiri di permukaan, namun memendam luka masa kecil sejak kepergian sang ayah. Setiap pagi ia mampir ke Bakoel Koffie untuk secangkir latte panas tanpa gula, tanpa menyadari barista di depannya adalah malaikat kecil masa lalunya.",
      tags: ["Pekerja Keras", "Pencinta Kopi", "Tangguh", "Gengsian"]
    },
    {
      id: "pak-jatmiko",
      name: "Pak Jatmiko",
      initial: "J",
      image: "assets/images/characters/pak-jatmiko.jpg",
      role: "Tokoh Pendukung",
      age: "58 Tahun",
      profession: "Pemilik Bakoel Koffie Cikini",
      personality: "Bijak, Humoris, Hangat, Figur Ayah",
      color: "#4A2E1B",
      quote: "Kopi itu tidak bisa dipaksa matang buru-buru. Begitu juga hati manusia.",
      bio: "Pemilik kedai kopi legendaris yang telah menyaksikan ribuan cerita di Cikini. Sosok yang menemukan dan mengangkat Rei, mendidiknya menjadi barista sejati, sekaligus tempat curhat terbaik yang selalu tahu kapan harus memberi dorongan.",
      tags: ["Mentor Bijak", "Legenda Kopi", "Penuh Nasihat"]
    },
    {
      id: "winda",
      name: "Winda",
      initial: "W",
      image: "assets/images/characters/winda.jpg",
      role: "Sahabat Dekat",
      age: "25 Tahun",
      profession: "Rekan Kerja & Sahabat Arletta",
      personality: "Ekstrovert, Ceplas-ceplos, Ceria, Sangat Suportif",
      color: "#D97724",
      quote: "Letta, kalau cowok itu membuatkan kopi sambil menatapmu seperti itu, itu namanya cinta, bukan sekadar keramahan toko.",
      bio: "Sahabat terdekat Arletta sejak insiden Stasiun Senen enam tahun lalu. Sosok pendukung yang selalu heboh, suka menggoda Arletta dan Rei, tapi siap menjadi benteng terdepan jika ada orang yang melukai sahabatnya.",
      tags: ["Sahabat Sejati", "Penyemangat", "Pelindung"]
    },
    {
      id: "kak-sari",
      name: "Kak Sari",
      initial: "S",
      image: "assets/images/characters/kak-sari.jpg",
      role: "Keluarga",
      age: "26 Tahun",
      profession: "Kakak Perempuan Rei",
      personality: "Modis, Jail, Percaya Diri, Protektif",
      color: "#A24857",
      quote: "Adik kecilku ternyata sudah pintar membuat perempuan cemburu sampai mau melabrakku ya?",
      bio: "Kakak perempuan Rei yang berpenampilan menarik dan suka usil. Kehadirannya di kafe sempat memicu kecemburuan Arletta yang meledak-ledak, yang justru menjadi titik balik di mana Arletta sadar betapa dalamnya ia mencintai Rei.",
      tags: ["Kakak Jahil", "Pemicu Cemburu", "Modis"]
    },
    {
      id: "moka",
      name: "Moka",
      initial: "M",
      image: "assets/images/characters/moka.jpg",
      role: "Kucing Kafe",
      age: "Anak Kucing",
      profession: "Maskot Bakoel Koffie",
      personality: "Manja, Tenang, Menghangatkan Suasana",
      color: "#8C5C38",
      quote: "Dengkuran halus di dekat kaki Rei yang sanggup mencairkan ketegangan apa pun.",
      bio: "Anak kucing berbulu belang cokelat susu yang diselamatkan Rei dari emperan kafe di Bab 15. Kehadirannya menjadi saksi hangat kebersamaan Rei, Arletta, dan Winda, sekaligus katalis rasa sayang di antara mereka.",
      tags: ["Anak Kucing", "Pencuri Perhatian", "Maskot Kedai"]
    }
  ]
};

const NOVEL_CHAPTERS = """ + json.dumps(chapters_output, indent=2, ensure_ascii=False) + """;
"""

with open("assets/js/chapters-data.js", "w", encoding="utf-8") as f:
    f.write(output_js)

print("SUCCESS: Updated assets/js/chapters-data.js without emojis and with character image support!")
