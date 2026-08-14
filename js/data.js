// ================================================================
// PRAMIDIA KARINA — PORTFOLIO DATA LAYER
// Dipakai bersama oleh index.html (main.js) & admin.html (admin.js).
// Data portofolio dibaca/ditulis lewat API backend (server.js), yang
// menyimpannya ke data.json di server. DEFAULT_PORTFOLIO_DATA hanya
// dipakai sebagai fallback kalau server tidak bisa dihubungi, dan
// sebagai isi "Reset ke Default" di admin.html.
//
// Bidang teks yang mendukung dwibahasa (ID/EN) disimpan sebagai objek
// { id: '...', en: '...' } — lihat js/i18n.js untuk helper t()/tList()
// yang membaca objek ini sesuai bahasa aktif.
// ================================================================

// Key localStorage tempat token login admin disimpan (lihat js/admin.js).
// Didefinisikan di sini karena data.js dimuat lebih dulu di admin.html
// dan dipakai bersama oleh savePortfolioData() di bawah.
const ADMIN_TOKEN_KEY = 'karinaAdminToken';

const DEFAULT_PORTFOLIO_DATA = {
  "hero": {
    "tagBadge": {
      "id": "Portofolio Kerja 2019–2026",
      "en": "Work Portfolio 2019–2026"
    },
    "roleNormal": {
      "id": "E-commerce Specialist &",
      "en": "E-commerce Specialist &"
    },
    "roleHighlight": {
      "id": "Digital Marketing Enthusiast",
      "en": "Digital Marketing Enthusiast"
    },
    "sub": {
      "id": "Kumpulan proyek yang pernah saya kerjakan di dunia e-commerce & digital marketing — mulai dari membangun website toko dari nol, mengelola kampanye marketplace, sampai produksi konten yang mendorong penjualan.",
      "en": "A collection of projects I've worked on in e-commerce & digital marketing — from building an online store from scratch, managing marketplace campaigns, to producing content that drives sales."
    },
    "floaty": [
      {
        "icon": "📈",
        "id": "+20% Penjualan",
        "en": "+20% Sales"
      },
      {
        "icon": "⭐",
        "id": "Rating Toko 4.85",
        "en": "4.85 Store Rating"
      },
      {
        "icon": "💬",
        "id": "99%+ Respons",
        "en": "99%+ Response Rate"
      }
    ],
    "ctaPrimary": {
      "id": "Lihat Pengalaman Kerja →",
      "en": "View Work Experience →"
    },
    "ctaSecondary": {
      "id": "Lihat Portofolio Proyek",
      "en": "View Project Portfolio"
    }
  },
  "about": {
    "paragraphs": [
      {
        "id": "Halo! Saya Pramidia Karina Putri, lulusan Sastra Indonesia Universitas Airlangga (GPA 3.73, lulus 3 tahun 4 bulan) yang membangun karier di e-commerce & digital marketing. Saat ini saya membangun website e-commerce baru perusahaan dari nol menggunakan AI-assisted coding (Claude Code), sekaligus mengelola katalog dan kampanye di Shopee, TikTok Shop, dan Lazada.",
        "en": "Hi, I'm Pramidia Karina Putri, an Indonesian Literature graduate from Universitas Airlangga (GPA 3.73, graduated in 3 years 4 months) who has built a career in e-commerce & digital marketing. I'm currently building the company's new e-commerce website from scratch using AI-assisted coding (Claude Code), while also managing the product catalog and campaigns on Shopee, TikTok Shop, and Lazada."
      },
      {
        "id": "Saya terbiasa kerja dengan angka — mempertahankan tingkat respons chat 99%+, rating toko 4.85, dan menjalankan kampanye mingguan yang menaikkan penjualan hingga 20%. Di luar itu, saya juga senang memproduksi konten visual, copywriting, dan mengelola sisi customer engagement.",
        "en": "I'm used to working with numbers — maintaining a 99%+ chat response rate, a 4.85 store rating, and running weekly campaigns that boosted sales by up to 20%. Beyond that, I also enjoy producing visual content, copywriting, and managing customer engagement."
      }
    ],
    "specialization": [
      { "id": "spec-1", "skill": { "id": "Marketplace Management", "en": "Marketplace Management" }, "level": { "id": "Expert", "en": "Expert" } },
      { "id": "spec-2", "skill": { "id": "Campaign & Promo Strategy", "en": "Campaign & Promo Strategy" }, "level": { "id": "Expert", "en": "Expert" } },
      { "id": "spec-3", "skill": { "id": "Content & Visual Production", "en": "Content & Visual Production" }, "level": { "id": "Mahir", "en": "Proficient" } },
      { "id": "spec-4", "skill": { "id": "Social Media Marketing", "en": "Social Media Marketing" }, "level": { "id": "Mahir", "en": "Proficient" } },
      { "id": "spec-5", "skill": { "id": "AI-Assisted Coding (Claude Code)", "en": "AI-Assisted Coding (Claude Code)" }, "level": { "id": "Mahir", "en": "Proficient" } },
      { "id": "spec-6", "skill": { "id": "Performance Data Analysis", "en": "Performance Data Analysis" }, "level": { "id": "Menengah", "en": "Intermediate" } }
    ]
  },
  "contact": {
    "email": "pramidiakarinap@gmail.com",
    "whatsapp": "+62 821-3802-5473 (WhatsApp)",
    "location": "Rungkut, Surabaya",
    "socialLinks": [],
    "icons": {
      "email": "",
      "whatsapp": "",
      "location": ""
    }
  },
  "workHistory": [
    {
      "id": "wh-1",
      "icon": "💼",
      "role": {
        "id": "E-commerce Specialist",
        "en": "E-commerce Specialist"
      },
      "company": "PT Tanu Inovasi Jaya",
      "period": {
        "id": "2026 – Sekarang",
        "en": "2026 – Present"
      },
      "description": {
        "id": "Membangun website e-commerce perusahaan dari nol sebagai kanal penjualan direct-to-consumer baru, menggunakan AI-assisted coding (Claude Code) untuk mempercepat pengembangan. Merancang & menjalankan kampanye mingguan di Shopee, TikTok Shop, dan Lazada yang menaikkan penjualan hingga 20%, serta membuat Chrome extension internal untuk analisis harga kompetitor.",
        "en": "Building the company's e-commerce website from scratch as a new direct-to-consumer sales channel, using AI-assisted coding (Claude Code) to speed up development. Planning & running weekly campaigns on Shopee, TikTok Shop, and Lazada that increased sales by up to 20%, and building an internal Chrome extension for competitor price analysis."
      }
    },
    {
      "id": "wh-2",
      "icon": "🛍️",
      "role": {
        "id": "Customer Service & E-commerce Content Specialist",
        "en": "Customer Service & E-commerce Content Specialist"
      },
      "company": "PT Tanu Inovasi Jaya",
      "period": {
        "id": "2025 – 2026",
        "en": "2025 – 2026"
      },
      "description": {
        "id": "Menjaga response rate 100% dalam maksimal 3 jam, memproduksi 20+ video TikTok/Instagram dan 20+ aset visual per bulan, serta membantu perencanaan kampanye marketplace bulanan.",
        "en": "Maintaining a 100% response rate within a maximum of 3 hours, producing 20+ TikTok/Instagram videos and 20+ visual assets per month, and helping plan monthly marketplace campaigns."
      }
    },
    {
      "id": "wh-3",
      "icon": "📱",
      "role": {
        "id": "Social Media & Content Specialist",
        "en": "Social Media & Content Specialist"
      },
      "company": "La Sposa Surabaya",
      "period": {
        "id": "2024 – 2025",
        "en": "2024 – 2025"
      },
      "description": {
        "id": "Merencanakan & memproduksi konten (termasuk iklan) dengan 6–8 post per minggu, menaikkan engagement audiens sebesar 20%, serta berhasil closing dengan 3+ klien selama 4 bulan masa kerja.",
        "en": "Planning & producing content (including ads) with 6–8 posts per week, increasing audience engagement by 20%, and successfully closing deals with 3+ clients over 4 months."
      }
    },
    {
      "id": "wh-4",
      "icon": "🚀",
      "role": {
        "id": "Marketing Squad (User Acquisition)",
        "en": "Marketing Squad (User Acquisition)"
      },
      "company": "Studi Independen Bersertifikat — PT Jobhun Membangun Indonesia",
      "period": {
        "id": "2024",
        "en": "2024"
      },
      "description": {
        "id": "Membantu akuisisi pengguna baru untuk website Jobhun dan berkontribusi pada perencanaan marketing — berhasil membantu mendatangkan 100+ pengguna baru selama program berlangsung.",
        "en": "Helping acquire new users for the Jobhun website and contributing to marketing planning — successfully helped bring in 100+ new users during the program."
      }
    },
    {
      "id": "wh-5",
      "icon": "✍️",
      "role": {
        "id": "UX Writer",
        "en": "UX Writer"
      },
      "company": "Studi Independen Bersertifikat — PT Jobhun Membangun Indonesia",
      "period": {
        "id": "2023",
        "en": "2023"
      },
      "description": {
        "id": "Mempelajari & mempraktikkan UX writing dan copywriting untuk antarmuka aplikasi. Proyek yang dikerjakan meraih pengakuan sebagai salah satu proyek terbaik dalam program.",
        "en": "Learning & practicing UX writing and copywriting for application interfaces. The project delivered was recognized as one of the best projects in the program."
      }
    },
    {
      "id": "wh-6",
      "icon": "📚",
      "role": {
        "id": "Editorial & Design Staff",
        "en": "Editorial & Design Staff"
      },
      "company": "CV Pustaka Cendekia Jaya",
      "period": {
        "id": "2019 – 2020",
        "en": "2019 – 2020"
      },
      "description": {
        "id": "Merancang cover untuk 30+ judul buku pelajaran SD dan mengedit 25+ judul buku (sesuai kaidah EYD & KBBI), termasuk menangani proses layout penuh untuk 15+ proyek buku.",
        "en": "Designing covers for 30+ elementary school textbook titles and editing 25+ book titles (following EYD & KBBI standards), including handling full layout production for 15+ book projects."
      }
    }
  ],
  "projects": [
    {
      "id": "pr-1",
      "title": {
        "id": "Web Ecommerce",
        "en": "E-commerce Website"
      },
      "company": "PT Tanu Inovasi Jaya",
      "role": {
        "id": "E-commerce Specialist",
        "en": "E-commerce Specialist"
      },
      "period": {
        "id": "2026 – SEKARANG",
        "en": "2026 – PRESENT"
      },
      "description": {
        "id": "Membangun website e-commerce perusahaan dari nol sebagai kanal penjualan direct-to-consumer, menggunakan AI-assisted coding (Claude Code).",
        "en": "Building the company's e-commerce website from scratch as a direct-to-consumer sales channel, using AI-assisted coding (Claude Code)."
      },
      "overview": {
        "id": "Merancang dan membangun website e-commerce PT Tanu Inovasi Jaya dari nol sebagai kanal penjualan direct-to-consumer baru, menggunakan AI-assisted coding (Claude Code) untuk mempercepat siklus pengembangan tanpa tim engineering internal. Selain situs utama, juga mengembangkan Chrome extension internal untuk memantau & menganalisis harga kompetitor secara otomatis, mendukung keputusan pricing dan promosi tim.",
        "en": "Designed and built PT Tanu Inovasi Jaya's e-commerce website from scratch as a new direct-to-consumer sales channel, using AI-assisted coding (Claude Code) to speed up the development cycle without an internal engineering team. Alongside the main site, also developed an internal Chrome extension to automatically monitor & analyze competitor pricing, supporting the team's pricing and promotion decisions."
      },
      "tags": [
        "Web Development",
        "AI-Assisted Coding",
        "Chrome Extension"
      ],
      "keyResults": {
        "id": [
          "Website e-commerce baru diluncurkan sebagai kanal direct-to-consumer pertama perusahaan",
          "Chrome extension internal untuk analisis harga kompetitor dipakai tim pricing & promosi",
          "Seluruh pengembangan dilakukan solo dengan AI-assisted coding (Claude Code), tanpa tim engineering tambahan"
        ],
        "en": [
          "Launched a new e-commerce website as the company's first direct-to-consumer channel",
          "Internal Chrome extension for competitor price analysis adopted by the pricing & promotions team",
          "Entire development handled solo with AI-assisted coding (Claude Code), with no additional engineering team"
        ]
      },
      "deliverables": {
        "id": [
          "Website e-commerce full-stack (frontend, backend, admin panel)",
          "Chrome extension analisis harga kompetitor",
          "Dokumentasi teknis dasar untuk maintenance"
        ],
        "en": [
          "Full-stack e-commerce website (frontend, backend, admin panel)",
          "Competitor price analysis Chrome extension",
          "Basic technical documentation for maintenance"
        ]
      },
      "gallery": [],
      "imageUrl": "",
      "socialLinks": []
    },
    {
      "id": "pr-2",
      "title": {
        "id": "Shopee, Tokopedia, Lazada Performance",
        "en": "Shopee, Tokopedia, Lazada Performance"
      },
      "company": "PT Tanu Inovasi Jaya",
      "role": {
        "id": "E-commerce Specialist",
        "en": "E-commerce Specialist"
      },
      "period": {
        "id": "2026 – SEKARANG",
        "en": "2026 – PRESENT"
      },
      "description": {
        "id": "Merancang & menjalankan kampanye mingguan di Shopee, Tokopedia, dan Lazada untuk mendorong performa penjualan marketplace.",
        "en": "Planning & running weekly campaigns on Shopee, Tokopedia, and Lazada to drive marketplace sales performance."
      },
      "overview": {
        "id": "Mengelola performa toko & kampanye penjualan di tiga marketplace utama — Shopee, Tokopedia, dan Lazada — mulai dari perencanaan flash sale, voucher promo, hingga optimasi katalog produk. Kampanye mingguan dirancang berdasarkan data penjualan periode sebelumnya untuk memaksimalkan konversi.",
        "en": "Managing store performance & sales campaigns across three major marketplaces — Shopee, Tokopedia, and Lazada — from planning flash sales and promo vouchers to optimizing the product catalog. Weekly campaigns are designed based on prior period sales data to maximize conversion."
      },
      "tags": [
        "Campaign Management",
        "Marketplace",
        "Performance Optimization"
      ],
      "keyResults": {
        "id": [
          "Menaikkan penjualan hingga 20% dibanding periode non-kampanye",
          "Menjaga rating toko di angka 4.85",
          "Mempertahankan response rate chat 99%+"
        ],
        "en": [
          "Increased sales by up to 20% compared to non-campaign periods",
          "Maintained a store rating of 4.85",
          "Sustained a 99%+ chat response rate"
        ]
      },
      "deliverables": {
        "id": [
          "Kalender kampanye mingguan lintas 3 marketplace",
          "25+ materi promosi per bulan (banner, cover produk, copywriting)",
          "Laporan performa & rekomendasi optimasi katalog"
        ],
        "en": [
          "Weekly campaign calendar across 3 marketplaces",
          "25+ promotional materials per month (banners, product covers, copywriting)",
          "Performance reports & catalog optimization recommendations"
        ]
      },
      "gallery": [],
      "imageUrl": "",
      "socialLinks": []
    },
    {
      "id": "pr-3",
      "title": {
        "id": "Ecommerce Content Promotion",
        "en": "E-commerce Content Promotion"
      },
      "company": "PT Tanu Inovasi Jaya",
      "role": {
        "id": "Customer Service & E-commerce Content Specialist",
        "en": "Customer Service & E-commerce Content Specialist"
      },
      "period": {
        "id": "2025 – 2026",
        "en": "2025 – 2026"
      },
      "description": {
        "id": "Memproduksi konten promosi & menjaga customer engagement untuk mendukung penjualan e-commerce.",
        "en": "Producing promotional content & maintaining customer engagement to support e-commerce sales."
      },
      "overview": {
        "id": "Bertanggung jawab atas produksi konten promosi e-commerce (video TikTok/Instagram & aset visual) sekaligus menjaga kualitas layanan pelanggan lewat chat, sebagai dua sisi yang saling mendukung untuk meningkatkan konversi dan kepuasan pembeli.",
        "en": "Responsible for producing e-commerce promotional content (TikTok/Instagram videos & visual assets) while also maintaining service quality through chat support — two sides that reinforce each other to improve conversion and buyer satisfaction."
      },
      "tags": [
        "Content Production",
        "Customer Service"
      ],
      "keyResults": {
        "id": [
          "Response rate 100% dalam maksimal 3 jam",
          "20+ video TikTok/Instagram diproduksi per bulan",
          "20+ aset visual promosi per bulan"
        ],
        "en": [
          "100% response rate within a maximum of 3 hours",
          "20+ TikTok/Instagram videos produced per month",
          "20+ promotional visual assets per month"
        ]
      },
      "deliverables": {
        "id": [
          "Video promosi produk (TikTok/Instagram)",
          "Aset visual promosi (banner, cover produk)",
          "Perencanaan kampanye marketplace bulanan"
        ],
        "en": [
          "Product promotional videos (TikTok/Instagram)",
          "Promotional visual assets (banners, product covers)",
          "Monthly marketplace campaign planning"
        ]
      },
      "gallery": [],
      "imageUrl": "",
      "socialLinks": []
    },
    {
      "id": "pr-4",
      "title": {
        "id": "Brand Development & Visual Identity",
        "en": "Brand Development & Visual Identity"
      },
      "company": "CV Pustaka Cendekia Jaya",
      "role": {
        "id": "Editorial & Design Staff",
        "en": "Editorial & Design Staff"
      },
      "period": {
        "id": "2019 – 2020",
        "en": "2019 – 2020"
      },
      "description": {
        "id": "Merancang identitas visual & cover untuk lini buku pelajaran, menjaga konsistensi desain di puluhan judul.",
        "en": "Designing visual identity & covers for a line of school textbooks, maintaining design consistency across dozens of titles."
      },
      "overview": {
        "id": "Merancang cover dan mengatur identitas visual untuk lini buku pelajaran SD, memastikan konsistensi gaya desain di puluhan judul sekaligus menjaga kualitas editorial sesuai kaidah EYD & KBBI.",
        "en": "Designed covers and managed visual identity for a line of elementary school textbooks, ensuring consistent design style across dozens of titles while maintaining editorial quality according to EYD & KBBI standards."
      },
      "tags": [
        "Editorial Design",
        "Visual Identity"
      ],
      "keyResults": {
        "id": [
          "Merancang cover untuk 30+ judul buku pelajaran SD",
          "Mengedit 25+ judul buku sesuai kaidah EYD & KBBI",
          "Menangani proses layout penuh untuk 15+ proyek buku"
        ],
        "en": [
          "Designed covers for 30+ elementary school textbook titles",
          "Edited 25+ book titles according to EYD & KBBI standards",
          "Handled full layout production for 15+ book projects"
        ]
      },
      "deliverables": {
        "id": [
          "Desain cover buku",
          "Layout isi buku",
          "Penyuntingan naskah"
        ],
        "en": [
          "Book cover design",
          "Book interior layout",
          "Manuscript editing"
        ]
      },
      "gallery": [],
      "imageUrl": "",
      "socialLinks": []
    },
    {
      "id": "pr-5",
      "title": {
        "id": "Social Media Content",
        "en": "Social Media Content"
      },
      "company": "La Sposa Surabaya",
      "role": {
        "id": "Social Media & Content Specialist",
        "en": "Social Media & Content Specialist"
      },
      "period": {
        "id": "2024 – 2025",
        "en": "2024 – 2025"
      },
      "description": {
        "id": "Merencanakan & memproduksi konten media sosial (termasuk iklan) untuk menaikkan engagement dan closing klien.",
        "en": "Planning & producing social media content (including ads) to increase engagement and close clients."
      },
      "overview": {
        "id": "Merencanakan dan memproduksi konten media sosial secara rutin, termasuk materi iklan, untuk membangun engagement audiens dan mendukung proses closing klien La Sposa Surabaya.",
        "en": "Planned and produced social media content on a regular basis, including ad materials, to build audience engagement and support the client-closing process for La Sposa Surabaya."
      },
      "tags": [
        "Social Media",
        "Ads",
        "Content Production"
      ],
      "keyResults": {
        "id": [
          "6–8 post per minggu",
          "Menaikkan engagement audiens sebesar 20%",
          "Berhasil closing dengan 3+ klien selama 4 bulan masa kerja"
        ],
        "en": [
          "6–8 posts per week",
          "Increased audience engagement by 20%",
          "Successfully closed deals with 3+ clients over 4 months"
        ]
      },
      "deliverables": {
        "id": [
          "Konten feed & story media sosial",
          "Materi iklan (ads creative)",
          "Kalender konten mingguan"
        ],
        "en": [
          "Social media feed & story content",
          "Ad creative materials",
          "Weekly content calendar"
        ]
      },
      "gallery": [],
      "imageUrl": "",
      "socialLinks": []
    },
    {
      "id": "pr-6",
      "title": {
        "id": "Instagram Feeds Design",
        "en": "Instagram Feeds Design"
      },
      "company": "La Sposa Surabaya",
      "role": {
        "id": "Social Media & Content Specialist",
        "en": "Social Media & Content Specialist"
      },
      "period": {
        "id": "2024 – 2025",
        "en": "2024 – 2025"
      },
      "description": {
        "id": "Menata estetika & konsistensi visual grid Instagram sebagai bagian dari strategi konten media sosial.",
        "en": "Curating the aesthetics & visual consistency of the Instagram grid as part of the social media content strategy."
      },
      "overview": {
        "id": "Merancang tata letak & estetika grid Instagram agar konsisten secara visual, melengkapi strategi konten media sosial untuk memperkuat citra brand di mata calon klien.",
        "en": "Designed the layout & aesthetics of the Instagram grid for visual consistency, complementing the social media content strategy to strengthen the brand's image in the eyes of prospective clients."
      },
      "tags": [
        "Instagram",
        "Visual Design",
        "Social Media"
      ],
      "keyResults": {
        "id": [
          "Menjaga konsistensi visual feed sebagai bagian dari strategi engagement 20%",
          "Mendukung proses closing 3+ klien lewat kesan visual yang konsisten"
        ],
        "en": [
          "Maintained visual feed consistency as part of the 20% engagement growth strategy",
          "Supported the closing of 3+ clients through a consistent visual impression"
        ]
      },
      "deliverables": {
        "id": [
          "Grid/layout feed Instagram",
          "Template konten visual",
          "Panduan konsistensi visual brand"
        ],
        "en": [
          "Instagram feed grid/layout",
          "Visual content templates",
          "Brand visual consistency guidelines"
        ]
      },
      "gallery": [],
      "imageUrl": "",
      "socialLinks": []
    }
  ],
  "certifications": [],
  "bootcamps": [
    {
      "id": "bc-1",
      "name": {
        "id": "Studi Independen Bersertifikat (MSIB) — UX Writer & Marketing Squad",
        "en": "Certified Independent Study (MSIB) — UX Writer & Marketing Squad"
      },
      "organizer": "PT Jobhun Membangun Indonesia (Program Kampus Merdeka)",
      "period": {
        "id": "2023 – 2024",
        "en": "2023 – 2024"
      },
      "description": {
        "id": "Mengikuti program Studi Independen Bersertifikat MSIB dengan dua fokus track: UX Writing & copywriting antarmuka aplikasi (2023), dan Marketing Squad untuk akuisisi pengguna baru (2024). Proyek UX writing yang dikerjakan meraih pengakuan sebagai salah satu proyek terbaik dalam program.",
        "en": "Participated in the MSIB Certified Independent Study program with two focus tracks: UX Writing & copywriting for application interfaces (2023), and Marketing Squad for new user acquisition (2024). The UX writing project delivered was recognized as one of the best projects in the program."
      }
    }
  ],
  "tools": [
    {
      "id": "tc-1",
      "category": {
        "id": "Marketplace Tools",
        "en": "Marketplace Tools"
      },
      "items": [
        { "name": "Shopee Seller Center", "icon": "🛒" },
        { "name": "TikTok Shop Seller Center", "icon": "🎵" },
        { "name": "Lazada Seller Center", "icon": "🛍️" }
      ]
    },
    {
      "id": "tc-2",
      "category": {
        "id": "AI & Web Dev Tools",
        "en": "AI & Web Dev Tools"
      },
      "items": [
        { "name": "Claude Code (AI-Assisted Coding)", "icon": "🤖" },
        { "name": "Chrome Extension Development", "icon": "🧩" }
      ]
    }
  ]
};

function structuredCloneData(obj){
  return JSON.parse(JSON.stringify(obj));
}

function normalizePortfolioData(parsed){
  if(!parsed || typeof parsed !== 'object') return structuredCloneData(DEFAULT_PORTFOLIO_DATA);
  return {
    hero: parsed.hero || structuredCloneData(DEFAULT_PORTFOLIO_DATA.hero),
    about: parsed.about || structuredCloneData(DEFAULT_PORTFOLIO_DATA.about),
    contact: parsed.contact || structuredCloneData(DEFAULT_PORTFOLIO_DATA.contact),
    workHistory: Array.isArray(parsed.workHistory) ? parsed.workHistory : [],
    projects: Array.isArray(parsed.projects) ? parsed.projects : [],
    certifications: Array.isArray(parsed.certifications) ? parsed.certifications : [],
    bootcamps: Array.isArray(parsed.bootcamps) ? parsed.bootcamps : [],
    tools: Array.isArray(parsed.tools) ? parsed.tools : []
  };
}

// Ambil data portofolio dari API (GET /api/data). Kalau server tidak
// bisa dihubungi, pakai data default bawaan supaya halaman tetap tampil.
async function loadPortfolioData(){
  try{
    const res = await fetch('/api/data');
    if(!res.ok) throw new Error('HTTP ' + res.status);
    const parsed = await res.json();
    return normalizePortfolioData(parsed);
  }catch(err){
    console.warn('Gagal memuat data dari server, memakai data default bawaan.', err);
    return structuredCloneData(DEFAULT_PORTFOLIO_DATA);
  }
}

// Simpan data portofolio ke API (POST /api/data), yang menuliskannya
// ke data.json di server. Wajib login admin — token dikirim lewat header
// Authorization. Melempar error kalau gagal supaya pemanggil bisa
// menampilkan pesan ke pengguna.
async function savePortfolioData(data){
  const token = localStorage.getItem(ADMIN_TOKEN_KEY);
  const res = await fetch('/api/data', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { 'Authorization': 'Bearer ' + token } : {})
    },
    body: JSON.stringify(data)
  });
  if(!res.ok){
    const body = await res.json().catch(() => ({}));
    if(res.status === 401){
      localStorage.removeItem(ADMIN_TOKEN_KEY);
      window.location.reload();
    }
    throw new Error(body.error || ('Gagal menyimpan data (HTTP ' + res.status + ')'));
  }
  return res.json();
}

function generateId(prefix){
  return prefix + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

// Emoji ikon dekoratif untuk tombol link media sosial, dipetakan dari nama
// platform. Dipakai bersama oleh js/main.js & js/project-detail.js.
function socialIcon(platform){
  const p = (platform || '').toLowerCase();
  if(p.includes('instagram')) return '📷';
  if(p.includes('tiktok')) return '🎵';
  if(p.includes('youtube')) return '▶️';
  if(p.includes('linkedin')) return '💼';
  if(p.includes('twitter') || p === 'x') return '🐦';
  if(p.includes('facebook')) return '👍';
  return '🔗';
}

// Tombol link media sosial. Kalau `link.icon` diisi (path/URL logo hasil
// upload lewat admin), tampilkan sebagai <img> kecil; kalau tidak, pakai
// emoji fallback dari socialIcon(platform).
function createSocialLinkBtn(link){
  const a = document.createElement('a');
  a.className = 'social-link-btn';
  a.href = link.url;
  a.target = '_blank';
  a.rel = 'noopener noreferrer';
  if(link.icon){
    const img = document.createElement('img');
    img.className = 'social-link-icon';
    img.src = link.icon;
    img.alt = '';
    a.appendChild(img);
    a.appendChild(document.createTextNode(link.platform || ''));
  }else{
    a.textContent = socialIcon(link.platform) + ' ' + (link.platform || '');
  }
  return a;
}

// Render link media sosial (data.contact.socialLinks) ke footer — dipakai
// index.html & project-detail.html. Aman dipanggil walau elemen tidak ada.
function renderFooterSocialLinks(data){
  const container = document.getElementById('footer-social-links');
  if(!container) return;
  container.innerHTML = '';
  const links = (data && data.contact && data.contact.socialLinks) || [];
  links.forEach(link => {
    if(link && link.url) container.appendChild(createSocialLinkBtn(link));
  });
}

// Pola barcode dekoratif di footer — dipakai index.html & admin.html.
function renderFooterBarcode(){
  const barcode = document.getElementById('barcode');
  if(!barcode || barcode.childElementCount > 0) return;

  for(let i = 0; i < 48; i++){
    const bar = document.createElement('span');
    const h = Math.random() * 22 + 10;
    const w = Math.random() > 0.7 ? 4 : 2;
    bar.style.height = h + 'px';
    bar.style.width = w + 'px';
    barcode.appendChild(bar);
  }
}
