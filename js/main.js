// ================================================================
// PRAMIDIA KARINA — PORTFOLIO SCRIPTS (index.html)
// Mengambil data dari GET /api/data (lewat js/data.js) dan menampilkan
// Hero, Tentang, Spesialisasi, Kontak, Pengalaman Kerja, Portofolio,
// Sertifikasi, Bootcamp, & Tools secara dinamis — mendukung dwibahasa
// (ID/EN) lewat js/i18n.js (t()/tList()/currentLang/applyUIStrings()).
//
// Detail proyek portofolio dipindah ke halaman terpisah
// (project-detail.html) — kartu proyek me-redirect ke sana. Detail
// pengalaman kerja tetap pakai modal pop-up di halaman ini.
// ================================================================

let currentData = null;
let openModalWorkItem = null;

function renderHero(data){
  const hero = data.hero;
  if(!hero) return;

  const tagBadge = document.getElementById('hero-tag-badge');
  if(tagBadge) tagBadge.textContent = t(hero.tagBadge);

  const roleNormal = document.getElementById('hero-role-normal');
  if(roleNormal) roleNormal.textContent = t(hero.roleNormal);

  const roleHighlight = document.getElementById('hero-role-highlight');
  if(roleHighlight) roleHighlight.textContent = t(hero.roleHighlight);

  const sub = document.getElementById('hero-sub');
  if(sub) sub.textContent = t(hero.sub);

  (hero.floaty || []).forEach((item, i) => {
    const el = document.getElementById('hero-floaty-' + (i + 1));
    if(el) el.textContent = (item.icon ? item.icon + ' ' : '') + t(item);
  });

  const ctaPrimary = document.getElementById('hero-cta-primary');
  if(ctaPrimary) ctaPrimary.textContent = t(hero.ctaPrimary);

  const ctaSecondary = document.getElementById('hero-cta-secondary');
  if(ctaSecondary) ctaSecondary.textContent = t(hero.ctaSecondary);
}

function renderAbout(data){
  const container = document.getElementById('about-paragraphs');
  if(!container) return;
  container.innerHTML = '';
  data.about.paragraphs.forEach(para => {
    const p = document.createElement('p');
    p.textContent = t(para);
    container.appendChild(p);
  });
}

function renderSpecialization(data){
  const container = document.getElementById('spec-rows');
  if(!container) return;
  container.innerHTML = '';
  (data.about.specialization || []).forEach(item => {
    const row = document.createElement('div');
    row.className = 'spec-row';

    const skill = document.createElement('span');
    skill.textContent = t(item.skill);

    const level = document.createElement('span');
    level.className = 'pill';
    level.textContent = t(item.level);

    row.appendChild(skill);
    row.appendChild(level);
    container.appendChild(row);
  });
}

const CONTACT_DEFAULT_ICONS = { email: '✉️', whatsapp: '💬', location: '📍' };

// Render ikon kontak: pakai <img> kalau ada ikon kustom hasil upload
// (data.contact.icons[key]), atau emoji standar sebagai fallback.
function renderContactIcon(key, icons){
  const el = document.getElementById('contact-ic-' + key);
  if(!el) return;
  const customIcon = icons && icons[key];
  el.innerHTML = '';
  if(customIcon){
    const img = document.createElement('img');
    img.className = 'contact-ic-img';
    img.src = customIcon;
    img.alt = '';
    el.appendChild(img);
  }else{
    el.textContent = CONTACT_DEFAULT_ICONS[key];
  }
}

function renderContact(data){
  const map = {
    'contact-email': data.contact.email,
    'contact-whatsapp': data.contact.whatsapp,
    'contact-location': data.contact.location
  };
  Object.keys(map).forEach(id => {
    const el = document.getElementById(id);
    if(el) el.textContent = map[id];
  });

  const icons = data.contact.icons;
  Object.keys(CONTACT_DEFAULT_ICONS).forEach(key => renderContactIcon(key, icons));

  renderFooterSocialLinks(data);
}

// Pecah teks deskripsi ("- poin satu\n- poin dua...") jadi array poin bersih.
function parseBullets(text){
  return (text || '').split('\n').map(line => line.replace(/^[-•]\s*/, '').trim()).filter(Boolean);
}

const WORKEXP_CARD_BULLET_LIMIT = 3;

function renderWorkHistory(data){
  const container = document.getElementById('workexp-grid');
  if(!container) return;
  container.innerHTML = '';

  const dict = UI_STRINGS[currentLang];

  data.workHistory.forEach(item => {
    const bullets = parseBullets(t(item.description));

    const card = document.createElement('div');
    card.className = 'workexp-card';

    const icon = document.createElement('div');
    icon.className = 'workexp-icon';
    icon.textContent = item.icon || '💼';
    card.appendChild(icon);

    const head = document.createElement('div');
    head.className = 'workexp-head';

    const role = document.createElement('h3');
    role.className = 'workexp-role';
    role.textContent = t(item.role);

    const period = document.createElement('span');
    period.className = 'workexp-period';
    period.textContent = t(item.period);

    head.appendChild(role);
    head.appendChild(period);
    card.appendChild(head);

    const company = document.createElement('div');
    company.className = 'workexp-company';
    company.textContent = item.company;
    card.appendChild(company);

    const list = document.createElement('ul');
    list.className = 'workexp-bullets';
    bullets.slice(0, WORKEXP_CARD_BULLET_LIMIT).forEach(text => {
      const li = document.createElement('li');
      li.textContent = text;
      list.appendChild(li);
    });
    card.appendChild(list);

    const detailBtn = document.createElement('button');
    detailBtn.type = 'button';
    detailBtn.className = 'detail-link';
    detailBtn.textContent = dict.portfolioDetailLink;
    detailBtn.addEventListener('click', () => openWorkModal(item));
    card.appendChild(detailBtn);

    container.appendChild(card);
  });
}

// ---------- MODAL DETAIL PENGALAMAN KERJA ----------
function openWorkModal(item){
  openModalWorkItem = item;

  const overlay = document.getElementById('workexp-modal-overlay');
  document.getElementById('workexp-modal-icon').textContent = item.icon || '💼';
  document.getElementById('workexp-modal-role').textContent = t(item.role);
  document.getElementById('workexp-modal-period').textContent = t(item.period);
  document.getElementById('workexp-modal-company').textContent = item.company;

  const list = document.getElementById('workexp-modal-bullets');
  list.innerHTML = '';
  parseBullets(t(item.description)).forEach(text => {
    const li = document.createElement('li');
    li.textContent = text;
    list.appendChild(li);
  });

  overlay.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeWorkModal(){
  openModalWorkItem = null;
  const overlay = document.getElementById('workexp-modal-overlay');
  if(!overlay) return;
  overlay.classList.remove('open');
  document.body.style.overflow = '';
}

function renderPortfolio(data){
  const container = document.getElementById('portfolio-grid');
  if(!container) return;
  container.innerHTML = '';

  const dict = UI_STRINGS[currentLang];

  data.projects.forEach((proj, index) => {
    const card = document.createElement('div');
    card.className = 'product-card product-card-clickable';
    card.addEventListener('click', () => {
      window.location.href = 'project-detail.html?id=' + encodeURIComponent(proj.id);
    });

    const thumb = document.createElement('div');
    thumb.className = 'product-thumb thumb-' + ((index % 4) + 1);
    if(proj.imageUrl){
      const img = document.createElement('img');
      img.className = 'product-thumb-img';
      img.src = proj.imageUrl;
      img.alt = t(proj.title);
      thumb.appendChild(img);
    }else{
      thumb.textContent = dict.portfolioThumbPlaceholder;
    }
    card.appendChild(thumb);

    const periodText = t(proj.period);
    if(periodText){
      const sticker = document.createElement('span');
      sticker.className = 'sticker';
      sticker.textContent = periodText;
      card.appendChild(sticker);
    }

    const body = document.createElement('div');
    body.className = 'product-body';

    if(proj.company){
      const badge = document.createElement('span');
      badge.className = 'company-badge';
      badge.textContent = proj.company;
      body.appendChild(badge);
    }

    const title = document.createElement('h3');
    title.textContent = t(proj.title);
    body.appendChild(title);

    const desc = document.createElement('p');
    desc.textContent = t(proj.description);
    body.appendChild(desc);

    const tags = document.createElement('div');
    tags.className = 'tags';
    (proj.tags || []).forEach(tagText => {
      const tag = document.createElement('span');
      tag.className = 'tag';
      tag.textContent = tagText;
      tags.appendChild(tag);
    });
    body.appendChild(tags);

    if(proj.socialLinks && proj.socialLinks.length){
      const socialRow = document.createElement('div');
      socialRow.className = 'social-links-row';
      socialRow.addEventListener('click', e => e.stopPropagation());
      proj.socialLinks.forEach(link => {
        if(link && link.url) socialRow.appendChild(createSocialLinkBtn(link));
      });
      body.appendChild(socialRow);
    }

    const detailBtn = document.createElement('button');
    detailBtn.type = 'button';
    detailBtn.className = 'detail-link';
    detailBtn.textContent = dict.portfolioDetailLink;
    body.appendChild(detailBtn);

    card.appendChild(body);
    container.appendChild(card);
  });
}

function renderCertifications(data){
  const container = document.getElementById('certifications-grid');
  if(!container) return;
  container.innerHTML = '';

  const dict = UI_STRINGS[currentLang];

  if(!data.certifications || data.certifications.length === 0){
    container.innerHTML = '<p class="placeholder-note">' + dict.certEmptyNote + '</p>';
    return;
  }

  data.certifications.forEach(cert => {
    const card = document.createElement('div');
    card.className = 'cert-card';

    const icon = document.createElement('div');
    icon.className = 'cert-icon';
    icon.textContent = '🏅';

    const name = document.createElement('h3');
    name.className = 'cert-name';
    name.textContent = t(cert.name);

    const issuer = document.createElement('div');
    issuer.className = 'cert-issuer';
    issuer.textContent = cert.issuer;

    const year = document.createElement('span');
    year.className = 'cert-year';
    year.textContent = cert.year;

    card.appendChild(icon);
    card.appendChild(name);
    card.appendChild(issuer);
    card.appendChild(year);

    if(cert.url){
      const link = document.createElement('a');
      link.className = 'cert-link';
      link.href = cert.url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = dict.certLink;
      card.appendChild(link);
    }

    container.appendChild(card);
  });
}

function renderBootcamps(data){
  const container = document.getElementById('bootcamps-grid');
  if(!container) return;
  container.innerHTML = '';

  const dict = UI_STRINGS[currentLang];

  if(!data.bootcamps || data.bootcamps.length === 0){
    container.innerHTML = '<p class="placeholder-note">' + dict.bootcampEmptyNote + '</p>';
    return;
  }

  data.bootcamps.forEach(bc => {
    const card = document.createElement('div');
    card.className = 'bootcamp-card';

    // Baris 1: judul program (tebal).
    const name = document.createElement('h3');
    name.className = 'bootcamp-name';
    name.textContent = t(bc.name);

    // Baris 2: penyelenggara di kiri, badge tahun di kanan.
    const meta = document.createElement('div');
    meta.className = 'bootcamp-meta';

    const organizer = document.createElement('span');
    organizer.className = 'bootcamp-organizer';
    organizer.textContent = bc.organizer;

    const period = document.createElement('span');
    period.className = 'bootcamp-period';
    period.textContent = t(bc.period);

    meta.appendChild(organizer);
    meta.appendChild(period);

    // Baris 3: deskripsi ringkas.
    const desc = document.createElement('p');
    desc.className = 'desc';
    desc.textContent = t(bc.description);

    card.appendChild(name);
    card.appendChild(meta);
    card.appendChild(desc);

    container.appendChild(card);
  });
}

function renderTools(data){
  const container = document.getElementById('tools-grid');
  if(!container) return;
  container.innerHTML = '';

  const dict = UI_STRINGS[currentLang];

  if(!data.tools || data.tools.length === 0){
    container.innerHTML = '<p class="placeholder-note">' + dict.toolsEmptyNote + '</p>';
    return;
  }

  data.tools.forEach(group => {
    const card = document.createElement('div');
    card.className = 'tools-category';

    const h3 = document.createElement('h3');
    h3.textContent = t(group.category);

    const itemsWrap = document.createElement('div');
    itemsWrap.className = 'tools-items';
    (group.items || []).forEach(item => {
      const tool = document.createElement('div');
      tool.className = 'tool-item';
      const name = (item && typeof item === 'object') ? item.name : item;
      const icon = (item && typeof item === 'object') ? item.icon : '';

      if(icon && /^(https?:|\/|data:)/.test(icon)){
        const img = document.createElement('img');
        img.className = 'tool-icon';
        img.src = icon;
        img.alt = name;
        tool.appendChild(img);
      }else{
        const iconBox = document.createElement('div');
        iconBox.className = 'tool-icon-emoji';
        iconBox.textContent = icon || '🔧';
        tool.appendChild(iconBox);
      }

      const label = document.createElement('span');
      label.className = 'tool-name';
      label.textContent = name;
      tool.appendChild(label);

      itemsWrap.appendChild(tool);
    });

    card.appendChild(h3);
    card.appendChild(itemsWrap);
    container.appendChild(card);
  });
}

function renderAll(data){
  renderHero(data);
  renderAbout(data);
  renderSpecialization(data);
  renderContact(data);
  renderWorkHistory(data);
  renderPortfolio(data);
  renderCertifications(data);
  renderBootcamps(data);
  renderTools(data);
}

// ---------- LANGUAGE SWITCHER ----------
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
  if(currentData) renderAll(currentData);
  if(openModalWorkItem) openWorkModal(openModalWorkItem);
}

document.addEventListener('DOMContentLoaded', async () => {
  document.documentElement.lang = currentLang;
  applyUIStrings();
  updateLangSwitchUI();

  currentData = await loadPortfolioData();
  renderAll(currentData);
  renderFooterBarcode();

  document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.addEventListener('click', () => switchLanguage(btn.getAttribute('data-lang')));
  });

  const workModalClose = document.getElementById('workexp-modal-close');
  const workModalOverlay = document.getElementById('workexp-modal-overlay');
  if(workModalClose) workModalClose.addEventListener('click', closeWorkModal);
  if(workModalOverlay){
    workModalOverlay.addEventListener('click', (e) => {
      if(e.target === workModalOverlay) closeWorkModal();
    });
  }
  document.addEventListener('keydown', (e) => {
    if(e.key === 'Escape') closeWorkModal();
  });
});
