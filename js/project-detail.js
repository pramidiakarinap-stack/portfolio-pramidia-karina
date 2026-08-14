// ================================================================
// PRAMIDIA KARINA — PROJECT DETAIL PAGE (project-detail.html)
// Ambil 1 proyek dari GET /api/data (lewat js/data.js) berdasarkan
// ?id=... di URL, lalu render detail lengkapnya. Mendukung dwibahasa
// (ID/EN) lewat js/i18n.js, sama seperti index.html.
// ================================================================

let currentProject = null;

function getProjectIdFromUrl(){
  return new URLSearchParams(window.location.search).get('id');
}

// ---------- LIGHTBOX ZOOM GAMBAR (dengan navigasi Prev/Next) ----------
// lightboxImages menyimpan SEMUA foto proyek yang sedang dibuka (foto utama +
// galeri) supaya tombol Prev/Next & panah keyboard bisa menggeser di antara
// keduanya tanpa menutup lightbox.
let lightboxImages = [];
let lightboxIndex = 0;
let lightboxAlt = '';

function renderLightboxImage(){
  const img = document.getElementById('lightbox-img');
  const counter = document.getElementById('lightbox-counter');
  const prevBtn = document.getElementById('lightbox-prev');
  const nextBtn = document.getElementById('lightbox-next');

  img.src = lightboxImages[lightboxIndex];
  img.alt = lightboxAlt;

  const multi = lightboxImages.length > 1;
  prevBtn.hidden = !multi;
  nextBtn.hidden = !multi;
  counter.textContent = multi ? (lightboxIndex + 1) + ' / ' + lightboxImages.length : '';
}

function openLightbox(images, startIndex, alt){
  if(!images || !images.length) return;
  lightboxImages = images;
  lightboxIndex = ((startIndex % images.length) + images.length) % images.length;
  lightboxAlt = alt || '';
  renderLightboxImage();

  const overlay = document.getElementById('lightbox-overlay');
  overlay.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function stepLightbox(delta){
  if(!lightboxImages.length) return;
  lightboxIndex = (lightboxIndex + delta + lightboxImages.length) % lightboxImages.length;
  renderLightboxImage();
}

function closeLightbox(){
  const overlay = document.getElementById('lightbox-overlay');
  overlay.classList.remove('open');
  document.body.style.overflow = '';
  document.getElementById('lightbox-img').src = '';
  lightboxImages = [];
}

function fillDetailList(listId, sectionId, items){
  const list = document.getElementById(listId);
  const section = document.getElementById(sectionId);
  list.innerHTML = '';
  if(items && items.length){
    items.forEach(text => {
      const li = document.createElement('li');
      li.textContent = text;
      list.appendChild(li);
    });
    section.style.display = '';
  }else{
    section.style.display = 'none';
  }
}

// ---------- GALERI: BARIS THUMBNAIL DI BAWAH FOTO UTAMA ----------
// allImages = [fotoUtama, ...galeri] — dipakai supaya Prev/Next di dalam
// lightbox bisa menggeser antar SEMUA foto proyek (bukan cuma galeri).
function renderGalleryRow(galleryImages, allImages, altText){
  const wrap = document.getElementById('pd-gallery');
  wrap.innerHTML = '';
  galleryImages.forEach(src => {
    const img = document.createElement('img');
    img.src = src;
    img.alt = altText;
    img.loading = 'lazy';
    img.addEventListener('click', () => openLightbox(allImages, allImages.indexOf(src), altText));
    wrap.appendChild(img);
  });
}

function renderProjectDetail(proj){
  document.getElementById('pd-article').hidden = false;
  document.getElementById('pd-not-found').hidden = true;

  const titleText = t(proj.title);
  document.title = titleText + ' — Pramidia Karina';

  // Gabungkan foto utama + galeri jadi satu daftar supaya navigasi
  // Prev/Next di dalam lightbox bisa menggeser di antara semuanya.
  const allImages = [];
  if(proj.imageUrl) allImages.push(proj.imageUrl);
  (proj.gallery || []).forEach(src => {
    if(!allImages.includes(src)) allImages.push(src);
  });

  const thumb = document.getElementById('pd-thumb');
  thumb.className = 'pd-thumb';
  thumb.innerHTML = '';
  thumb.onclick = null;
  if(proj.imageUrl){
    const img = document.createElement('img');
    img.className = 'pd-thumb-img zoomable-img';
    img.src = proj.imageUrl;
    img.alt = titleText;
    img.addEventListener('click', () => openLightbox(allImages, 0, titleText));
    thumb.appendChild(img);
  }else{
    const thumbIndex = (currentData.projects.indexOf(proj) % 4) + 1;
    thumb.classList.add('pd-thumb-empty', 'thumb-' + thumbIndex);
  }

  document.getElementById('pd-title').textContent = titleText;
  const roleText = t(proj.role);
  document.getElementById('pd-role').textContent = roleText ? '💼 ' + roleText : '';
  document.getElementById('pd-period').textContent = t(proj.period);

  const badge = document.getElementById('pd-company-badge');
  if(proj.company){
    badge.textContent = proj.company;
    badge.style.display = '';
  }else{
    badge.style.display = 'none';
  }

  document.getElementById('pd-overview').textContent = t(proj.overview) || t(proj.description) || '';

  fillDetailList('pd-keyresults', 'pd-keyresults-section', tList(proj.keyResults));
  fillDetailList('pd-deliverables', 'pd-deliverables-section', tList(proj.deliverables));

  const galleryWrap = document.getElementById('pd-gallery');
  if(proj.gallery && proj.gallery.length){
    renderGalleryRow(proj.gallery, allImages, titleText);
    galleryWrap.style.display = '';
  }else{
    galleryWrap.innerHTML = '';
    galleryWrap.style.display = 'none';
  }

  const socialSection = document.getElementById('pd-sociallinks-section');
  const socialWrap = document.getElementById('pd-social-links');
  socialWrap.innerHTML = '';
  if(proj.socialLinks && proj.socialLinks.length){
    proj.socialLinks.forEach(link => {
      if(link && link.url) socialWrap.appendChild(createSocialLinkBtn(link));
    });
    socialSection.style.display = '';
  }else{
    socialSection.style.display = 'none';
  }

  const tagsWrap = document.getElementById('pd-tags');
  tagsWrap.innerHTML = '';
  (proj.tags || []).forEach(tg => {
    const tag = document.createElement('span');
    tag.className = 'tag';
    tag.textContent = tg;
    tagsWrap.appendChild(tag);
  });
}

function showNotFound(){
  document.getElementById('pd-article').hidden = true;
  document.getElementById('pd-not-found').hidden = false;
}

let currentData = null;

function updateLangSwitchUI(){
  document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-lang') === currentLang);
  });
}

function switchLanguage(lang){
  if(lang === currentLang || (lang !== 'id' && lang !== 'en')) return;
  setLanguage(lang);
  document.documentElement.lang = currentLang;
  applyUIStrings();
  updateLangSwitchUI();
  if(currentProject) renderProjectDetail(currentProject);
}

document.addEventListener('DOMContentLoaded', async () => {
  document.documentElement.lang = currentLang;
  applyUIStrings();
  updateLangSwitchUI();

  currentData = await loadPortfolioData();
  renderFooterSocialLinks(currentData);
  renderFooterBarcode();

  const id = getProjectIdFromUrl();
  currentProject = (currentData.projects || []).find(p => p.id === id) || null;

  if(currentProject){
    renderProjectDetail(currentProject);
  }else{
    showNotFound();
  }

  document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.addEventListener('click', () => switchLanguage(btn.getAttribute('data-lang')));
  });

  const lightboxOverlay = document.getElementById('lightbox-overlay');
  const lightboxClose = document.getElementById('lightbox-close');
  const lightboxPrev = document.getElementById('lightbox-prev');
  const lightboxNext = document.getElementById('lightbox-next');
  if(lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if(lightboxPrev) lightboxPrev.addEventListener('click', () => stepLightbox(-1));
  if(lightboxNext) lightboxNext.addEventListener('click', () => stepLightbox(1));
  if(lightboxOverlay){
    lightboxOverlay.addEventListener('click', (e) => {
      if(e.target === lightboxOverlay) closeLightbox();
    });
  }
  document.addEventListener('keydown', (e) => {
    if(!lightboxOverlay || !lightboxOverlay.classList.contains('open')) return;
    if(e.key === 'Escape') closeLightbox();
    if(e.key === 'ArrowLeft') stepLightbox(-1);
    if(e.key === 'ArrowRight') stepLightbox(1);
  });
});
