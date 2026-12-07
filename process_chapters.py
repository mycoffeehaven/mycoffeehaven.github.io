import os
import re
import json
import html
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


def style_from_font(base_font):
    """Return (bold, italic) flags parsed from a PDF font name."""
    bf_low = base_font.lower()
    bold = 'bold' in bf_low
    italic = 'italic' in bf_low or 'oblique' in bf_low
    return bold, italic


def render_inline_parts(parts):
    """Build inline HTML preserving bold/italic spans without trailing spaces inside tags."""
    runs = []
    for _x, bf, txt in parts:
        if not txt:
            continue
        b, it = style_from_font(bf)
        if txt.strip() == '':
            if runs:
                runs[-1][2] += txt
            continue
        if runs and runs[-1][0] == b and runs[-1][1] == it:
            runs[-1][2] += txt
        else:
            runs.append([b, it, txt])

    if not runs:
        return ''
    runs[0][2] = runs[0][2].lstrip()
    runs[-1][2] = runs[-1][2].rstrip()

    out = []
    for b, it, txt in runs:
        if not txt:
            continue
        lead_len = len(txt) - len(txt.lstrip())
        trail_len = len(txt) - len(txt.rstrip())
        lead_ws = txt[:lead_len]
        trail_ws = txt[len(txt) - trail_len:] if trail_len else ''
        core = txt.strip()
        if not core:
            out.append(txt)
            continue
        esc = html.escape(core, quote=False)
        if b and it:
            wrapped = f'<strong><em>{esc}</em></strong>'
        elif b:
            wrapped = f'<strong>{esc}</strong>'
        elif it:
            wrapped = f'<em>{esc}</em>'
        else:
            wrapped = esc
        out.append(f'{lead_ws}{wrapped}{trail_ws}')

    res = ''.join(out)
    res = re.sub(r'[ \t]{2,}', ' ', res).strip()
    return res


def is_subheading_line(ln, is_flush_left):
    """Detect flush-left bold section headings like 'Hari Pertama' or 'Sore Hari Ketiga'."""
    plain = ln['plain']
    return (
        is_flush_left
        and ln['all_bold']
        and len(plain) < 40
        and ':' not in plain
        and not plain.startswith(('"', '\u201c'))
    )


def extract_chapter_blocks(pdf_path):
    """Extract PDF content faithfully using coordinates and font styles."""
    reader = PdfReader(pdf_path)
    raw_pages = []
    all_lines_flat = []
    dys = []

    for pi, page in enumerate(reader.pages):
        spans = []

        def vis(text, cm, tm, fd, fs):
            if not text or text == '\n':
                return
            x = float(cm[0] * tm[4] + cm[2] * tm[5] + cm[4])
            y = float(cm[1] * tm[4] + cm[3] * tm[5] + cm[5])
            bf = str(fd.get('/BaseFont', '')).split('+')[-1] if fd else ''
            spans.append((x, y, bf, float(fs), text))

        page.extract_text(visitor_text=vis)

        lines = []
        for x, y, bf, _fs, txt in spans:
            if lines and abs(lines[-1]['y'] - y) < 2.5:
                lines[-1]['parts'].append((x, bf, txt))
                if txt.strip():
                    lines[-1]['xmin'] = min(lines[-1]['xmin'], x)
                    lines[-1]['xmax'] = max(lines[-1]['xmax'], x)
            else:
                if txt.strip() == '':
                    continue
                lines.append({'y': y, 'xmin': x, 'xmax': x, 'page': pi, 'parts': [(x, bf, txt)]})

        clean_lines = []
        for ln in lines:
            plain = re.sub(r'[ \t]+', ' ', ''.join(t for _, _, t in ln['parts'])).strip()
            if not plain:
                continue
            ln['plain'] = plain
            ln['html'] = render_inline_parts(ln['parts'])
            non_empty_fonts = [style_from_font(bf) for _, bf, t in ln['parts'] if t.strip()]
            ln['all_bold'] = bool(non_empty_fonts) and all(b for b, _ in non_empty_fonts)
            clean_lines.append(ln)

        for i in range(1, len(clean_lines)):
            dy = clean_lines[i - 1]['y'] - clean_lines[i]['y']
            if 8 < dy < 40:
                dys.append(dy)

        raw_pages.append(clean_lines)
        all_lines_flat.extend(clean_lines)

    if not all_lines_flat:
        return [], 0, len(reader.pages)

    left_margin = min(ln['xmin'] for ln in all_lines_flat)
    line_h = min(dys) if dys else 14.0
    para_dy_thresh = line_h * 1.28

    blocks = []
    word_count_parts = []
    current = None

    def flush():
        nonlocal current
        if not current:
            return
        joined_html = ' '.join(current['lines_html'])
        joined_html = re.sub(r'([A-Za-zÀ-ÿ])-\s+([a-zà-ÿ])', r'\1-\2', joined_html)
        joined_html = re.sub(r'</em>(\s+)<em>', r'\1', joined_html)
        joined_html = re.sub(r'</strong>(\s+)<strong>', r'\1', joined_html)
        joined_html = re.sub(r'[ \t]{2,}', ' ', joined_html).strip()

        joined_plain = ' '.join(current['lines_plain'])
        joined_plain = re.sub(r'([A-Za-zÀ-ÿ])-\s+([a-zà-ÿ])', r'\1-\2', joined_plain)
        joined_plain = re.sub(r'[ \t]{2,}', ' ', joined_plain).strip()
        word_count_parts.append(joined_plain)

        if current['type'] == 'quote':
            blocks.append({'type': 'quote', 'html': joined_html})
        else:
            blocks.append(joined_html)
        current = None

    first_line_seen = False
    for pi, plines in enumerate(raw_pages):
        for ln in plines:
            plain = ln['plain']
            xmin = ln['xmin']

            # Skip chapter title on first line only (header box already displays Bab X: Title)
            if not first_line_seen:
                first_line_seen = True
                if re.match(r'^bab\s+\d+\b', plain, re.I):
                    continue

            # Scene break (* * *, ***, ---)
            if re.match(r'^(\*\s*\*\s*\*+|-{3,}|—{3,})$', plain):
                flush()
                blocks.append({'type': 'break'})
                continue

            # Centered line (POV, Bagian, timestamps, section labels)
            if xmin > left_margin + 45:
                flush()
                btype = 'pov' if re.match(r'^(pov\b|bagian\b)', plain, re.I) else 'center'
                blocks.append({'type': btype, 'html': ln['html']})
                word_count_parts.append(plain)
                continue

            is_first_line_indent = xmin >= left_margin + 24
            is_quote_indent = (left_margin + 8) <= xmin < (left_margin + 24)
            is_flush_left = xmin < (left_margin + 8)
            target_type = 'quote' if is_quote_indent else 'p'

            if is_first_line_indent:
                flush()
                current = {
                    'type': 'p',
                    'lines_html': [ln['html']],
                    'lines_plain': [plain],
                    'last_y': ln['y'],
                    'last_page': pi
                }
                continue

            if current is None:
                if is_subheading_line(ln, is_flush_left):
                    blocks.append({'type': 'subheading', 'html': ln['html']})
                    word_count_parts.append(plain)
                else:
                    current = {
                        'type': target_type,
                        'lines_html': [ln['html']],
                        'lines_plain': [plain],
                        'last_y': ln['y'],
                        'last_page': pi
                    }
                continue

            same_page = (pi == current['last_page'])
            if same_page:
                dy = current['last_y'] - ln['y']
                mode_mismatch = (
                    (is_quote_indent and current['type'] != 'quote')
                    or (is_flush_left and current['type'] == 'quote')
                )
                if dy >= para_dy_thresh or mode_mismatch:
                    flush()
                    if is_subheading_line(ln, is_flush_left):
                        blocks.append({'type': 'subheading', 'html': ln['html']})
                        word_count_parts.append(plain)
                    else:
                        current = {
                            'type': target_type,
                            'lines_html': [ln['html']],
                            'lines_plain': [plain],
                            'last_y': ln['y'],
                            'last_page': pi
                        }
                else:
                    current['lines_html'].append(ln['html'])
                    current['lines_plain'].append(plain)
                    current['last_y'] = ln['y']
            else:
                prev_plain = current['lines_plain'][-1]
                ends_terminal = bool(re.search(r'[.!?…”"\']$', prev_plain))
                is_chat_start = bool(re.match(r'^[A-Z][a-zA-Z]+:\s*["“]', plain))
                mode_mismatch = (
                    (is_quote_indent and current['type'] != 'quote')
                    or (is_flush_left and current['type'] == 'quote')
                )
                if ends_terminal or is_subheading_line(ln, is_flush_left) or is_chat_start or mode_mismatch:
                    flush()
                    if is_subheading_line(ln, is_flush_left):
                        blocks.append({'type': 'subheading', 'html': ln['html']})
                        word_count_parts.append(plain)
                    else:
                        current = {
                            'type': target_type,
                            'lines_html': [ln['html']],
                            'lines_plain': [plain],
                            'last_y': ln['y'],
                            'last_page': pi
                        }
                else:
                    current['lines_html'].append(ln['html'])
                    current['lines_plain'].append(plain)
                    current['last_y'] = ln['y']
                    current['last_page'] = pi

    flush()
    full_plain = ' '.join(word_count_parts)
    word_count = len(full_plain.split())
    return blocks, word_count, len(reader.pages)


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
        paragraphs, word_count, pages = extract_chapter_blocks(pdf_file)
        read_time = max(2, round(word_count / 180))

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

# Preserve existing NOVEL_INFO header (including subPhotos, extendedBio, etc.) from chapters-data.js
chapters_js_path = "assets/js/chapters-data.js"
prefix = None
if os.path.exists(chapters_js_path):
    with open(chapters_js_path, "r", encoding="utf-8") as f:
        existing_js = f.read()
    marker = "const NOVEL_CHAPTERS = "
    idx = existing_js.find(marker)
    if idx != -1:
        prefix = existing_js[:idx + len(marker)]

if prefix is None:
    raise RuntimeError("Could not locate 'const NOVEL_CHAPTERS = ' in assets/js/chapters-data.js")

output_js = prefix + json.dumps(chapters_output, indent=2, ensure_ascii=False) + ";\n"

with open(chapters_js_path, "w", encoding="utf-8") as f:
    f.write(output_js)

print(f"SUCCESS: Regenerated {chapters_js_path} with coordinate-faithful PDF layout for {sum(1 for c in chapters_output if c['available'])} chapters.")
