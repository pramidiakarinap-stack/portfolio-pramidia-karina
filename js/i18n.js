// ================================================================
// PRAMIDIA KARINA — I18N (BAHASA INDONESIA / ENGLISH)
// Dipakai oleh index.html (js/main.js). Menyimpan:
//   - UI_STRINGS: kamus teks statis (nav, label section, form, dst.)
//   - t(field) / tList(field): helper membaca field bilingual dari
//     data.json, mis. { id:"...", en:"..." } atau { id:[...], en:[...] }
//   - setLanguage()/applyUIStrings(): mekanisme ganti bahasa tanpa reload
// ================================================================

const LANG_STORAGE_KEY = 'pramidiaLang';

let currentLang = (localStorage.getItem(LANG_STORAGE_KEY) === 'en') ? 'en' : 'id';

const UI_STRINGS = {
  id: {
    navAbout: 'Tentang',
    navWorkHistory: 'Pengalaman Kerja',
    navPortfolio: 'Portofolio',
    navCredentials: 'Sertifikasi',
    navTools: 'Tools',
    navContactCta: 'Hubungi Saya',

    aboutSectionLabel: '// tentang-saya',
    aboutTitle: 'Kenalan dulu, yuk.',
    specTitle: 'Spesialisasi',

    workHistorySectionLabel: '// pengalaman-kerja',
    workHistoryTitle: 'Perjalanan karier saya',
    workExpModalDescHeading: 'Tanggung Jawab & Pencapaian',

    portfolioSectionLabel: '// katalog-portofolio-proyek',
    portfolioTitle: 'Portofolio Proyek',
    portfolioThumbPlaceholder: 'Foto / gambar proyek',
    portfolioDetailLink: 'Lihat Detail →',

    credentialsSectionLabel: '// sertifikasi-training',
    credentialsTitle: 'Sertifikasi & Bootcamp',
    certSubheading: 'Sertifikasi',
    certEmptyNote: 'Belum ada sertifikat ditambahkan. Kelola lewat admin.html.',
    certLink: 'Lihat Sertifikat →',
    bootcampSubheading: 'Bootcamp & Training',
    bootcampEmptyNote: 'Belum ada bootcamp/training ditambahkan. Kelola lewat admin.html.',

    toolsSectionLabel: '// tools-skillset',
    toolsTitle: 'Tools & Skillset',
    toolsEmptyNote: 'Belum ada tools/skillset ditambahkan. Kelola lewat admin.html.',

    contactSectionLabel: '// mari terhubung',
    contactTitle: 'Siap Berkontribusi untuk Tim Anda',
    contactLead: 'Tertarik untuk merekrut atau mendiskusikan peluang karir di bidang E-commerce & Digital Marketing? Jangan ragu untuk menghubungi saya.',
    contactSummaryTitle: 'Ringkasan Singkat',
    contactSummaryFocus: 'Fokus Bidang',
    contactSummaryStatus: 'Status',
    contactSummaryStatusValue: 'Open to Work',
    contactWhatsappCta: 'Kirim Pesan via WhatsApp →',

    footerText: '© 2026 PRAMIDIA KARINA — PORTOFOLIO ECOMMERCE & MARKETING',

    modalOverview: 'Overview',
    modalKeyResults: 'Key Results',
    modalDeliverables: 'Deliverables',
    modalGallery: 'Galeri',
    modalSocialLinks: 'Media Sosial',
    modalCloseAria: 'Tutup detail proyek',

    pdBackLink: '← Kembali ke Portofolio',
    pdNotFoundTitle: 'Proyek tidak ditemukan',
    pdNotFoundText: 'Proyek yang kamu cari tidak ada atau sudah dihapus.',
    pdCarouselPrev: '← Sebelumnya',
    pdCarouselNext: 'Berikutnya →'
  },
  en: {
    navAbout: 'About',
    navWorkHistory: 'Work Experience',
    navPortfolio: 'Portfolio',
    navCredentials: 'Certifications',
    navTools: 'Tools',
    navContactCta: 'Contact Me',

    aboutSectionLabel: '// about-me',
    aboutTitle: "Let's get acquainted.",
    specTitle: 'Specialization',

    workHistorySectionLabel: '// work-experience',
    workHistoryTitle: 'My career journey',
    workExpModalDescHeading: 'Responsibilities & Achievements',

    portfolioSectionLabel: '// project-portfolio-catalog',
    portfolioTitle: 'Project Portfolio',
    portfolioThumbPlaceholder: 'Project photo / image',
    portfolioDetailLink: 'View Details →',

    credentialsSectionLabel: '// certifications-training',
    credentialsTitle: 'Certifications & Bootcamps',
    certSubheading: 'Certifications',
    certEmptyNote: 'No certificates added yet. Manage via admin.html.',
    certLink: 'View Certificate →',
    bootcampSubheading: 'Bootcamps & Training',
    bootcampEmptyNote: 'No bootcamps/training added yet. Manage via admin.html.',

    toolsSectionLabel: '// tools-skillset',
    toolsTitle: 'Tools & Skillset',
    toolsEmptyNote: 'No tools/skillset added yet. Manage via admin.html.',

    contactSectionLabel: "// let's connect",
    contactTitle: 'Ready to Contribute to Your Team',
    contactLead: 'Interested in hiring or discussing career opportunities in E-commerce & Digital Marketing? Feel free to reach out to me.',
    contactSummaryTitle: 'Quick Summary',
    contactSummaryFocus: 'Focus Area',
    contactSummaryStatus: 'Status',
    contactSummaryStatusValue: 'Open to Work',
    contactWhatsappCta: 'Kirim Pesan via WhatsApp →',

    footerText: '© 2026 PRAMIDIA KARINA — E-COMMERCE & MARKETING PORTFOLIO',

    modalOverview: 'Overview',
    modalKeyResults: 'Key Results',
    modalDeliverables: 'Deliverables',
    modalGallery: 'Gallery',
    modalSocialLinks: 'Social Media',
    modalCloseAria: 'Close project details',

    pdBackLink: '← Back to Portfolio',
    pdNotFoundTitle: 'Project not found',
    pdNotFoundText: "The project you're looking for doesn't exist or has been removed.",
    pdCarouselPrev: '← Previous',
    pdCarouselNext: 'Next →'
  }
};

// Simpan pilihan bahasa & perbarui state global `currentLang`.
function setLanguage(lang){
  currentLang = (lang === 'en') ? 'en' : 'id';
  localStorage.setItem(LANG_STORAGE_KEY, currentLang);
}

// Baca field bilingual { id:"...", en:"..." } sesuai bahasa aktif.
// Field yang masih berupa string biasa (bukan objek) dikembalikan apa adanya,
// supaya kompatibel dengan data lama yang belum dikonversi.
function t(field){
  if(field && typeof field === 'object' && !Array.isArray(field)){
    return field[currentLang] || field.id || field.en || '';
  }
  return field || '';
}

// Sama seperti t(), tapi untuk field bilingual berisi array string
// (mis. keyResults / deliverables): { id:[...], en:[...] }.
function tList(field){
  if(field && typeof field === 'object' && !Array.isArray(field)){
    return field[currentLang] || field.id || field.en || [];
  }
  return Array.isArray(field) ? field : [];
}

// Terapkan UI_STRINGS ke semua elemen statis bertanda data-i18n(-placeholder/-aria).
function applyUIStrings(){
  const dict = UI_STRINGS[currentLang] || UI_STRINGS.id;

  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if(dict[key] !== undefined) el.textContent = dict[key];
  });

  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    const key = el.getAttribute('data-i18n-placeholder');
    if(dict[key] !== undefined) el.placeholder = dict[key];
  });

  document.querySelectorAll('[data-i18n-aria]').forEach(el => {
    const key = el.getAttribute('data-i18n-aria');
    if(dict[key] !== undefined) el.setAttribute('aria-label', dict[key]);
  });
}
