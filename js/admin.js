// ================================================================
// PRAMIDIA KARINA — ADMIN PANEL SCRIPTS (admin.html)
// Dashboard + CRUD untuk Hero, Tentang Saya, Spesialisasi, Kontak,
// Pengalaman Kerja, Portofolio Proyek, Sertifikasi, Bootcamp &
// Training, dan Tools/Skillset. Data dibaca lewat GET /api/data dan
// disimpan lewat POST /api/data (server menulis ke data.json).
// Gambar proyek diunggah ke POST /api/upload dan disimpan fisik di
// assets/images/.
//
// Field yang mendukung dwibahasa (ID/EN) punya dua input terpisah di
// form (mis. #work-role-id & #work-role-en) dan disimpan ke data.json
// sebagai objek { id: "...", en: "..." }. Panel admin sendiri tidak
// punya language switcher — selalu menampilkan kedua bahasa sekaligus.
//
// Navigasi antar section pakai sidebar (kiri, desktop) / topbar
// (mobile) — hanya satu "view" yang tampil dalam satu waktu, lihat
// switchView(). Dashboard menampilkan ringkasan jumlah data.
// ================================================================

let portfolioData = null;

const DEFAULT_IMAGE_HINT = 'Pilih file untuk diunggah ke server (tersimpan di assets/images/), atau isi URL/path secara manual. Kosongkan untuk pakai placeholder warna.';

const ADMIN_VIEWS = ['dashboard', 'hero', 'about', 'specialization', 'contact', 'work', 'portfolio', 'certifications', 'bootcamps', 'tools'];

function val(id){
  return document.getElementById(id).value.trim();
}

function bilingual(idVal, enVal){
  return { id: idVal, en: enVal };
}

// Ambil sisi ID / EN dari field bilingual { id, en }. Aman dipakai juga
// untuk field lama yang masih berupa string biasa (fallback ke '').
function idText(field){
  return (field && typeof field === 'object') ? (field.id || '') : (field || '');
}
function enText(field){
  return (field && typeof field === 'object') ? (field.en || '') : '';
}

// Sama seperti idText()/enText(), tapi untuk field bilingual berisi
// array string (mis. keyResults / deliverables): { id:[...], en:[...] }.
function idList(field){
  return (field && typeof field === 'object' && Array.isArray(field.id)) ? field.id : [];
}
function enList(field){
  return (field && typeof field === 'object' && Array.isArray(field.en)) ? field.en : [];
}

function splitLines(value){
  return value.split('\n').map(s => s.trim()).filter(Boolean);
}

// Parse textarea "Platform | URL" (satu per baris) jadi array { platform, url }.
function parseSocialLinks(value){
  return splitLines(value).map(line => {
    const [platform, ...rest] = line.split('|');
    return { platform: (platform || '').trim(), url: rest.join('|').trim() };
  }).filter(link => link.platform && link.url);
}
function serializeSocialLinks(links){
  return (links || []).map(l => l.platform + ' | ' + l.url).join('\n');
}

function setImageStatus(text){
  document.getElementById('project-image-status').textContent = text;
}

// ---------- NAVIGASI SIDEBAR / VIEW ----------
function switchView(view){
  if(ADMIN_VIEWS.indexOf(view) === -1) view = 'dashboard';
  ADMIN_VIEWS.forEach(v => {
    const el = document.getElementById('view-' + v);
    if(el) el.hidden = (v !== view);
  });
  document.querySelectorAll('.admin-nav-item').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-view') === view);
  });
  window.scrollTo({ top: 0, behavior: 'smooth' });
  window.location.hash = view;
}

// ---------- DASHBOARD ----------
function renderDashboard(){
  const setStat = (id, value) => {
    const el = document.getElementById(id);
    if(el) el.textContent = value;
  };
  setStat('stat-workhistory', portfolioData.workHistory.length);
  setStat('stat-projects', portfolioData.projects.length);
  setStat('stat-certifications', portfolioData.certifications.length);
  setStat('stat-bootcamps', portfolioData.bootcamps.length);
  setStat('stat-tools', portfolioData.tools.length);

  const c = portfolioData.contact || {};
  const contactComplete = !!(c.email && c.whatsapp && c.location);
  setStat('stat-contact-status', contactComplete ? '✅ Lengkap' : '⚠️ Belum Lengkap');
}

// ---------- UPLOAD GAMBAR (dipakai bersama: proyek, tools, kontak) ----------
// Unggah 1 file ke POST /api/upload, kembalikan path lokalnya
// (mis. /assets/images/xxxx.png). Melempar error kalau gagal.
async function uploadImageFile(file){
  const formData = new FormData();
  formData.append('image', file);

  const token = localStorage.getItem(ADMIN_TOKEN_KEY);
  const res = await fetch('/api/upload', {
    method: 'POST',
    headers: token ? { 'Authorization': 'Bearer ' + token } : {},
    body: formData
  });
  const json = await res.json().catch(() => ({}));

  if(!res.ok || !json.success || !json.url){
    if(res.status === 401){
      localStorage.removeItem(ADMIN_TOKEN_KEY);
      window.location.reload();
    }
    throw new Error(json.error || ('Upload gagal (HTTP ' + res.status + ')'));
  }
  return json.url;
}

// Pasang listener upload generik: pilih file di `fileInput` -> unggah ->
// isi `urlInput` otomatis -> tampilkan status di `statusEl`.
function wireIconUpload(fileInput, urlInput, statusEl){
  fileInput.addEventListener('change', async () => {
    const file = fileInput.files[0];
    if(!file) return;
    statusEl.textContent = '⏳ Mengunggah...';
    fileInput.disabled = true;
    try{
      const url = await uploadImageFile(file);
      urlInput.value = url;
      statusEl.textContent = '✅ Logo terunggah — URL ikon terisi otomatis.';
    }catch(err){
      statusEl.textContent = '❌ ' + err.message;
    }finally{
      fileInput.disabled = false;
      fileInput.value = '';
    }
  });
}

// ---------- BARIS ITEM BER-IKON (Tools & Link Media Sosial Kontak) ----------
// Bangun 1 baris form dengan input teks sesuai `fields` (array of
// {key, placeholder}) + upload logo kustom + tombol hapus baris.
// Salah satu field HARUS berkey 'icon' (dipakai target upload).
function createIconItemRow(fields, data){
  const row = document.createElement('div');
  row.className = 'icon-item-row';

  const textInputs = {};
  fields.forEach(f => {
    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'icon-item-' + f.key;
    input.placeholder = f.placeholder;
    input.value = (data && data[f.key]) || '';
    textInputs[f.key] = input;
    row.appendChild(input);
  });

  const uploadWrap = document.createElement('div');
  uploadWrap.className = 'icon-item-upload';
  const fileInput = document.createElement('input');
  fileInput.type = 'file';
  fileInput.accept = 'image/*';
  const status = document.createElement('span');
  status.className = 'hint icon-item-status';
  status.textContent = 'Upload logo kustom (opsional)';
  wireIconUpload(fileInput, textInputs.icon, status);
  uploadWrap.appendChild(fileInput);
  uploadWrap.appendChild(status);
  row.appendChild(uploadWrap);

  const removeBtn = document.createElement('button');
  removeBtn.type = 'button';
  removeBtn.className = 'btn btn-danger btn-small';
  removeBtn.textContent = '✕';
  removeBtn.addEventListener('click', () => row.remove());
  row.appendChild(removeBtn);

  return row;
}

function createToolItemRow(item){
  return createIconItemRow([
    { key: 'name', placeholder: 'Nama tool, cth: Shopee Seller Center' },
    { key: 'icon', placeholder: 'Emoji (🛒) atau URL logo' }
  ], item);
}

function renderToolItemRows(items){
  const container = document.getElementById('tools-items-rows');
  container.innerHTML = '';
  (items && items.length ? items : [null]).forEach(item => {
    container.appendChild(createToolItemRow(item));
  });
}

function collectToolItemsFromRows(){
  const rows = document.querySelectorAll('#tools-items-rows .icon-item-row');
  const items = [];
  rows.forEach(row => {
    const name = row.querySelector('.icon-item-name').value.trim();
    const icon = row.querySelector('.icon-item-icon').value.trim();
    if(name) items.push({ name, icon });
  });
  return items;
}

function createSocialLinkRow(link){
  return createIconItemRow([
    { key: 'platform', placeholder: 'Platform, cth: Instagram' },
    { key: 'url', placeholder: 'https://...' },
    { key: 'icon', placeholder: 'URL ikon kustom (opsional)' }
  ], link);
}

function renderSocialLinkRows(links){
  const container = document.getElementById('contact-social-links-rows');
  container.innerHTML = '';
  (links && links.length ? links : [null]).forEach(link => {
    container.appendChild(createSocialLinkRow(link));
  });
}

function collectSocialLinksFromRows(){
  const rows = document.querySelectorAll('#contact-social-links-rows .icon-item-row');
  const links = [];
  rows.forEach(row => {
    const platform = row.querySelector('.icon-item-platform').value.trim();
    const url = row.querySelector('.icon-item-url').value.trim();
    const icon = row.querySelector('.icon-item-icon').value.trim();
    if(platform && url) links.push({ platform, url, icon });
  });
  return links;
}

async function handleProjectImageFileChange(event){
  const fileInput = event.target;
  const file = fileInput.files[0];
  const urlInput = document.getElementById('project-image');
  if(!file) return;

  setImageStatus('⏳ Mengunggah gambar...');
  fileInput.disabled = true;

  try{
    const url = await uploadImageFile(file);
    urlInput.value = url;
    setImageStatus('✅ Berhasil diunggah ke ' + url + ' — URL gambar terisi otomatis.');
  }catch(err){
    setImageStatus('❌ Upload gagal: ' + err.message);
  }finally{
    fileInput.disabled = false;
    fileInput.value = '';
  }
}

// ---------- HERO / BERANDA ----------
function fillHeroForm(){
  const hero = portfolioData.hero;
  document.getElementById('hero-tagbadge-id').value = idText(hero.tagBadge);
  document.getElementById('hero-tagbadge-en').value = enText(hero.tagBadge);
  document.getElementById('hero-role-normal-id').value = idText(hero.roleNormal);
  document.getElementById('hero-role-normal-en').value = enText(hero.roleNormal);
  document.getElementById('hero-role-highlight-id').value = idText(hero.roleHighlight);
  document.getElementById('hero-role-highlight-en').value = enText(hero.roleHighlight);
  document.getElementById('hero-sub-id').value = idText(hero.sub);
  document.getElementById('hero-sub-en').value = enText(hero.sub);
  document.getElementById('hero-cta-primary-id').value = idText(hero.ctaPrimary);
  document.getElementById('hero-cta-primary-en').value = enText(hero.ctaPrimary);
  document.getElementById('hero-cta-secondary-id').value = idText(hero.ctaSecondary);
  document.getElementById('hero-cta-secondary-en').value = enText(hero.ctaSecondary);

  (hero.floaty || []).forEach((item, i) => {
    const n = i + 1;
    const iconEl = document.getElementById('hero-floaty-' + n + '-icon');
    const idEl = document.getElementById('hero-floaty-' + n + '-id');
    const enEl = document.getElementById('hero-floaty-' + n + '-en');
    if(iconEl) iconEl.value = item.icon || '';
    if(idEl) idEl.value = item.id || '';
    if(enEl) enEl.value = item.en || '';
  });
}

async function handleHeroSubmit(event){
  event.preventDefault();
  const previous = structuredCloneData(portfolioData);

  portfolioData.hero = {
    tagBadge: bilingual(val('hero-tagbadge-id'), val('hero-tagbadge-en')),
    roleNormal: bilingual(val('hero-role-normal-id'), val('hero-role-normal-en')),
    roleHighlight: bilingual(val('hero-role-highlight-id'), val('hero-role-highlight-en')),
    sub: bilingual(val('hero-sub-id'), val('hero-sub-en')),
    floaty: [1, 2, 3].map(n => ({
      icon: val('hero-floaty-' + n + '-icon'),
      id: val('hero-floaty-' + n + '-id'),
      en: val('hero-floaty-' + n + '-en')
    })),
    ctaPrimary: bilingual(val('hero-cta-primary-id'), val('hero-cta-primary-en')),
    ctaSecondary: bilingual(val('hero-cta-secondary-id'), val('hero-cta-secondary-en'))
  };

  try{
    await savePortfolioData(portfolioData);
    alert('Hero tersimpan.');
  }catch(err){
    portfolioData = previous;
    alert('Gagal menyimpan: ' + err.message);
  }
}

// ---------- TENTANG SAYA ----------
function fillAboutForm(){
  document.getElementById('about-p1-id').value = idText(portfolioData.about.paragraphs[0]);
  document.getElementById('about-p1-en').value = enText(portfolioData.about.paragraphs[0]);
  document.getElementById('about-p2-id').value = idText(portfolioData.about.paragraphs[1]);
  document.getElementById('about-p2-en').value = enText(portfolioData.about.paragraphs[1]);
}

async function handleAboutSubmit(event){
  event.preventDefault();
  const previous = structuredCloneData(portfolioData);

  portfolioData.about.paragraphs = [
    bilingual(val('about-p1-id'), val('about-p1-en')),
    bilingual(val('about-p2-id'), val('about-p2-en'))
  ];

  try{
    await savePortfolioData(portfolioData);
    alert('Tentang Saya tersimpan.');
  }catch(err){
    portfolioData = previous;
    alert('Gagal menyimpan: ' + err.message);
  }
}

// ---------- SPESIALISASI ----------
function renderSpecList(){
  const list = document.getElementById('spec-list');
  list.innerHTML = '';

  const specs = portfolioData.about.specialization || [];
  if(specs.length === 0){
    list.innerHTML = '<p class="empty-note">Belum ada spesialisasi. Tambahkan lewat form di atas.</p>';
    return;
  }

  specs.forEach(item => {
    const row = document.createElement('div');
    row.className = 'entry-item';

    const main = document.createElement('div');
    main.className = 'entry-item-main';

    const title = document.createElement('div');
    title.className = 'entry-item-title';
    title.textContent = idText(item.skill);

    const meta = document.createElement('div');
    meta.className = 'entry-item-meta mono';
    meta.textContent = 'Level: ' + idText(item.level);

    main.appendChild(title);
    main.appendChild(meta);

    const actions = document.createElement('div');
    actions.className = 'entry-item-actions';

    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.className = 'btn btn-ghost btn-small';
    editBtn.textContent = 'Edit';
    editBtn.addEventListener('click', () => editSpecItem(item.id));

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'btn btn-danger btn-small';
    delBtn.textContent = 'Hapus';
    delBtn.addEventListener('click', () => deleteSpecItem(item.id));

    actions.appendChild(editBtn);
    actions.appendChild(delBtn);

    row.appendChild(main);
    row.appendChild(actions);
    list.appendChild(row);
  });
}

function editSpecItem(id){
  const item = (portfolioData.about.specialization || []).find(s => s.id === id);
  if(!item) return;
  document.getElementById('spec-edit-id').value = item.id;
  document.getElementById('spec-skill-id').value = idText(item.skill);
  document.getElementById('spec-skill-en').value = enText(item.skill);
  document.getElementById('spec-level-id').value = idText(item.level);
  document.getElementById('spec-level-en').value = enText(item.level);
  document.getElementById('spec-submit-btn').textContent = 'Update Spesialisasi';
  document.getElementById('spec-cancel-btn').style.display = 'inline-flex';
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function resetSpecForm(){
  document.getElementById('spec-form').reset();
  document.getElementById('spec-edit-id').value = '';
  document.getElementById('spec-submit-btn').textContent = 'Tambah Spesialisasi';
  document.getElementById('spec-cancel-btn').style.display = 'none';
}

async function deleteSpecItem(id){
  if(!confirm('Hapus spesialisasi ini?')) return;
  const previous = structuredCloneData(portfolioData);
  portfolioData.about.specialization = (portfolioData.about.specialization || []).filter(s => s.id !== id);
  try{
    await savePortfolioData(portfolioData);
    renderSpecList();
  }catch(err){
    portfolioData = previous;
    alert('Gagal menghapus: ' + err.message);
  }
}

async function handleSpecSubmit(event){
  event.preventDefault();
  const editId = val('spec-edit-id');
  const skill = bilingual(val('spec-skill-id'), val('spec-skill-en'));
  const level = bilingual(val('spec-level-id'), val('spec-level-en'));

  const previous = structuredCloneData(portfolioData);
  if(!portfolioData.about.specialization) portfolioData.about.specialization = [];

  if(editId){
    const item = portfolioData.about.specialization.find(s => s.id === editId);
    if(item){
      item.skill = skill;
      item.level = level;
    }
  }else{
    portfolioData.about.specialization.unshift({ id: generateId('spec'), skill, level });
  }

  try{
    await savePortfolioData(portfolioData);
    resetSpecForm();
    renderSpecList();
  }catch(err){
    portfolioData = previous;
    alert('Gagal menyimpan: ' + err.message);
  }
}

// ---------- KONTAK ----------
function fillContactForm(){
  document.getElementById('contact-email-input').value = portfolioData.contact.email || '';
  document.getElementById('contact-whatsapp-input').value = portfolioData.contact.whatsapp || '';
  document.getElementById('contact-location-input').value = portfolioData.contact.location || '';

  const icons = portfolioData.contact.icons || {};
  document.getElementById('contact-icon-email').value = icons.email || '';
  document.getElementById('contact-icon-whatsapp').value = icons.whatsapp || '';
  document.getElementById('contact-icon-location').value = icons.location || '';

  renderSocialLinkRows(portfolioData.contact.socialLinks);
}

async function handleContactSubmit(event){
  event.preventDefault();
  const previous = structuredCloneData(portfolioData);

  portfolioData.contact = {
    email: val('contact-email-input'),
    whatsapp: val('contact-whatsapp-input'),
    location: val('contact-location-input'),
    socialLinks: collectSocialLinksFromRows(),
    icons: {
      email: val('contact-icon-email'),
      whatsapp: val('contact-icon-whatsapp'),
      location: val('contact-icon-location')
    }
  };

  try{
    await savePortfolioData(portfolioData);
    renderDashboard();
    alert('Kontak tersimpan.');
  }catch(err){
    portfolioData = previous;
    alert('Gagal menyimpan: ' + err.message);
  }
}

// ---------- PENGALAMAN KERJA ----------
function renderWorkList(){
  const list = document.getElementById('work-list');
  list.innerHTML = '';

  if(portfolioData.workHistory.length === 0){
    list.innerHTML = '<p class="empty-note">Belum ada pengalaman kerja. Tambahkan lewat form di atas.</p>';
    return;
  }

  portfolioData.workHistory.forEach(item => {
    const row = document.createElement('div');
    row.className = 'entry-item';

    const main = document.createElement('div');
    main.className = 'entry-item-main';

    const title = document.createElement('div');
    title.className = 'entry-item-title';
    title.textContent = (item.icon ? item.icon + ' ' : '') + idText(item.role);

    const meta = document.createElement('div');
    meta.className = 'entry-item-meta mono';
    meta.textContent = item.company + ' • ' + idText(item.period);

    main.appendChild(title);
    main.appendChild(meta);

    const actions = document.createElement('div');
    actions.className = 'entry-item-actions';

    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.className = 'btn btn-ghost btn-small';
    editBtn.textContent = 'Edit';
    editBtn.addEventListener('click', () => editWorkItem(item.id));

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'btn btn-danger btn-small';
    delBtn.textContent = 'Hapus';
    delBtn.addEventListener('click', () => deleteWorkItem(item.id));

    actions.appendChild(editBtn);
    actions.appendChild(delBtn);

    row.appendChild(main);
    row.appendChild(actions);
    list.appendChild(row);
  });
}

function editWorkItem(id){
  const item = portfolioData.workHistory.find(w => w.id === id);
  if(!item) return;
  document.getElementById('work-edit-id').value = item.id;
  document.getElementById('work-role-id').value = idText(item.role);
  document.getElementById('work-role-en').value = enText(item.role);
  document.getElementById('work-company').value = item.company;
  document.getElementById('work-period-id').value = idText(item.period);
  document.getElementById('work-period-en').value = enText(item.period);
  document.getElementById('work-description-id').value = idText(item.description);
  document.getElementById('work-description-en').value = enText(item.description);
  document.getElementById('work-submit-btn').textContent = 'Update Pengalaman';
  document.getElementById('work-cancel-btn').style.display = 'inline-flex';
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function resetWorkForm(){
  document.getElementById('work-form').reset();
  document.getElementById('work-edit-id').value = '';
  document.getElementById('work-submit-btn').textContent = 'Tambah Pengalaman';
  document.getElementById('work-cancel-btn').style.display = 'none';
}

async function deleteWorkItem(id){
  if(!confirm('Hapus pengalaman kerja ini?')) return;
  const previous = structuredCloneData(portfolioData);
  portfolioData.workHistory = portfolioData.workHistory.filter(w => w.id !== id);
  try{
    await savePortfolioData(portfolioData);
    renderWorkList();
    renderDashboard();
  }catch(err){
    portfolioData = previous;
    alert('Gagal menghapus: ' + err.message);
  }
}

async function handleWorkSubmit(event){
  event.preventDefault();
  const editId = val('work-edit-id');
  const role = bilingual(val('work-role-id'), val('work-role-en'));
  const company = val('work-company');
  const period = bilingual(val('work-period-id'), val('work-period-en'));
  const description = bilingual(val('work-description-id'), val('work-description-en'));

  const previous = structuredCloneData(portfolioData);

  if(editId){
    const item = portfolioData.workHistory.find(w => w.id === editId);
    if(item){
      item.role = role;
      item.company = company;
      item.period = period;
      item.description = description;
    }
  }else{
    portfolioData.workHistory.unshift({
      id: generateId('wh'),
      icon: '💼',
      role, company, period, description
    });
  }

  try{
    await savePortfolioData(portfolioData);
    resetWorkForm();
    renderWorkList();
    renderDashboard();
  }catch(err){
    portfolioData = previous;
    alert('Gagal menyimpan: ' + err.message);
  }
}

// ---------- PORTOFOLIO PROYEK ----------
function renderProjectList(){
  const list = document.getElementById('project-list');
  list.innerHTML = '';

  if(portfolioData.projects.length === 0){
    list.innerHTML = '<p class="empty-note">Belum ada proyek. Tambahkan lewat form di atas.</p>';
    return;
  }

  portfolioData.projects.forEach(proj => {
    const row = document.createElement('div');
    row.className = 'entry-item';

    if(proj.imageUrl){
      const img = document.createElement('img');
      img.className = 'entry-item-thumb';
      img.src = proj.imageUrl;
      img.alt = idText(proj.title);
      row.appendChild(img);
    }

    const main = document.createElement('div');
    main.className = 'entry-item-main';

    const title = document.createElement('div');
    title.className = 'entry-item-title';
    title.textContent = idText(proj.title);

    const meta = document.createElement('div');
    meta.className = 'entry-item-meta mono';
    meta.textContent = proj.company + (idText(proj.role) ? ' — ' + idText(proj.role) : '') + ((proj.tags && proj.tags.length) ? ' • ' + proj.tags.join(', ') : '');

    main.appendChild(title);
    main.appendChild(meta);

    const actions = document.createElement('div');
    actions.className = 'entry-item-actions';

    const viewBtn = document.createElement('a');
    viewBtn.className = 'btn btn-ghost btn-small';
    viewBtn.textContent = 'Lihat';
    viewBtn.href = 'project-detail.html?id=' + encodeURIComponent(proj.id);
    viewBtn.target = '_blank';
    viewBtn.rel = 'noopener noreferrer';

    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.className = 'btn btn-ghost btn-small';
    editBtn.textContent = 'Edit';
    editBtn.addEventListener('click', () => editProjectItem(proj.id));

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'btn btn-danger btn-small';
    delBtn.textContent = 'Hapus';
    delBtn.addEventListener('click', () => deleteProjectItem(proj.id));

    actions.appendChild(viewBtn);
    actions.appendChild(editBtn);
    actions.appendChild(delBtn);

    row.appendChild(main);
    row.appendChild(actions);
    list.appendChild(row);
  });
}

function editProjectItem(id){
  const proj = portfolioData.projects.find(p => p.id === id);
  if(!proj) return;
  document.getElementById('project-edit-id').value = proj.id;
  document.getElementById('project-title-id').value = idText(proj.title);
  document.getElementById('project-title-en').value = enText(proj.title);
  document.getElementById('project-company').value = proj.company;
  document.getElementById('project-role-id').value = idText(proj.role);
  document.getElementById('project-role-en').value = enText(proj.role);
  document.getElementById('project-period-id').value = idText(proj.period);
  document.getElementById('project-period-en').value = enText(proj.period);
  document.getElementById('project-description-id').value = idText(proj.description);
  document.getElementById('project-description-en').value = enText(proj.description);
  document.getElementById('project-overview-id').value = idText(proj.overview);
  document.getElementById('project-overview-en').value = enText(proj.overview);
  document.getElementById('project-keyresults-id').value = idList(proj.keyResults).join('\n');
  document.getElementById('project-keyresults-en').value = enList(proj.keyResults).join('\n');
  document.getElementById('project-deliverables-id').value = idList(proj.deliverables).join('\n');
  document.getElementById('project-deliverables-en').value = enList(proj.deliverables).join('\n');
  document.getElementById('project-tags').value = (proj.tags || []).join(', ');
  document.getElementById('project-social-links').value = serializeSocialLinks(proj.socialLinks);
  document.getElementById('project-image').value = proj.imageUrl || '';
  document.getElementById('project-gallery').value = (proj.gallery || []).join('\n');
  setImageStatus(DEFAULT_IMAGE_HINT);
  document.getElementById('project-submit-btn').textContent = 'Update Proyek';
  document.getElementById('project-cancel-btn').style.display = 'inline-flex';
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function resetProjectForm(){
  document.getElementById('project-form').reset();
  document.getElementById('project-edit-id').value = '';
  document.getElementById('project-submit-btn').textContent = 'Tambah Proyek';
  document.getElementById('project-cancel-btn').style.display = 'none';
  setImageStatus(DEFAULT_IMAGE_HINT);
}

async function deleteProjectItem(id){
  if(!confirm('Hapus proyek ini dari katalog?')) return;
  const previous = structuredCloneData(portfolioData);
  portfolioData.projects = portfolioData.projects.filter(p => p.id !== id);
  try{
    await savePortfolioData(portfolioData);
    renderProjectList();
    renderDashboard();
  }catch(err){
    portfolioData = previous;
    alert('Gagal menghapus: ' + err.message);
  }
}

async function handleProjectSubmit(event){
  event.preventDefault();
  const editId = val('project-edit-id');
  const title = bilingual(val('project-title-id'), val('project-title-en'));
  const company = val('project-company');
  const role = bilingual(val('project-role-id'), val('project-role-en'));
  const period = bilingual(val('project-period-id'), val('project-period-en'));
  const description = bilingual(val('project-description-id'), val('project-description-en'));
  const overview = bilingual(val('project-overview-id'), val('project-overview-en'));
  const keyResults = {
    id: splitLines(document.getElementById('project-keyresults-id').value),
    en: splitLines(document.getElementById('project-keyresults-en').value)
  };
  const deliverables = {
    id: splitLines(document.getElementById('project-deliverables-id').value),
    en: splitLines(document.getElementById('project-deliverables-en').value)
  };
  const tags = val('project-tags').split(',').map(tg => tg.trim()).filter(Boolean);
  const socialLinks = parseSocialLinks(document.getElementById('project-social-links').value);
  const imageUrl = val('project-image');
  const gallery = splitLines(document.getElementById('project-gallery').value);

  const previous = structuredCloneData(portfolioData);

  if(editId){
    const proj = portfolioData.projects.find(p => p.id === editId);
    if(proj){
      proj.title = title;
      proj.company = company;
      proj.role = role;
      proj.period = period;
      proj.description = description;
      proj.overview = overview;
      proj.keyResults = keyResults;
      proj.deliverables = deliverables;
      proj.tags = tags;
      proj.socialLinks = socialLinks;
      proj.imageUrl = imageUrl;
      proj.gallery = gallery;
    }
  }else{
    portfolioData.projects.unshift({
      id: generateId('pr'),
      title, company, role, period, description, overview,
      keyResults, deliverables, tags, socialLinks, imageUrl, gallery
    });
  }

  try{
    await savePortfolioData(portfolioData);
    resetProjectForm();
    renderProjectList();
    renderDashboard();
  }catch(err){
    portfolioData = previous;
    alert('Gagal menyimpan: ' + err.message);
  }
}

// ---------- SERTIFIKASI ----------
function renderCertList(){
  const list = document.getElementById('cert-list');
  list.innerHTML = '';

  if(portfolioData.certifications.length === 0){
    list.innerHTML = '<p class="empty-note">Belum ada sertifikat. Tambahkan lewat form di atas.</p>';
    return;
  }

  portfolioData.certifications.forEach(cert => {
    const row = document.createElement('div');
    row.className = 'entry-item';

    const main = document.createElement('div');
    main.className = 'entry-item-main';

    const title = document.createElement('div');
    title.className = 'entry-item-title';
    title.textContent = idText(cert.name);

    const meta = document.createElement('div');
    meta.className = 'entry-item-meta mono';
    meta.textContent = cert.issuer + ' • ' + cert.year + (cert.url ? ' • ' + cert.url : '');

    main.appendChild(title);
    main.appendChild(meta);

    const actions = document.createElement('div');
    actions.className = 'entry-item-actions';

    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.className = 'btn btn-ghost btn-small';
    editBtn.textContent = 'Edit';
    editBtn.addEventListener('click', () => editCertItem(cert.id));

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'btn btn-danger btn-small';
    delBtn.textContent = 'Hapus';
    delBtn.addEventListener('click', () => deleteCertItem(cert.id));

    actions.appendChild(editBtn);
    actions.appendChild(delBtn);

    row.appendChild(main);
    row.appendChild(actions);
    list.appendChild(row);
  });
}

function editCertItem(id){
  const cert = portfolioData.certifications.find(c => c.id === id);
  if(!cert) return;
  document.getElementById('cert-edit-id').value = cert.id;
  document.getElementById('cert-name-id').value = idText(cert.name);
  document.getElementById('cert-name-en').value = enText(cert.name);
  document.getElementById('cert-issuer').value = cert.issuer;
  document.getElementById('cert-year').value = cert.year;
  document.getElementById('cert-url').value = cert.url || '';
  document.getElementById('cert-submit-btn').textContent = 'Update Sertifikat';
  document.getElementById('cert-cancel-btn').style.display = 'inline-flex';
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function resetCertForm(){
  document.getElementById('cert-form').reset();
  document.getElementById('cert-edit-id').value = '';
  document.getElementById('cert-submit-btn').textContent = 'Tambah Sertifikat';
  document.getElementById('cert-cancel-btn').style.display = 'none';
}

async function deleteCertItem(id){
  if(!confirm('Hapus sertifikat ini?')) return;
  const previous = structuredCloneData(portfolioData);
  portfolioData.certifications = portfolioData.certifications.filter(c => c.id !== id);
  try{
    await savePortfolioData(portfolioData);
    renderCertList();
    renderDashboard();
  }catch(err){
    portfolioData = previous;
    alert('Gagal menghapus: ' + err.message);
  }
}

async function handleCertSubmit(event){
  event.preventDefault();
  const editId = val('cert-edit-id');
  const name = bilingual(val('cert-name-id'), val('cert-name-en'));
  const issuer = val('cert-issuer');
  const year = val('cert-year');
  const url = val('cert-url');

  const previous = structuredCloneData(portfolioData);

  if(editId){
    const cert = portfolioData.certifications.find(c => c.id === editId);
    if(cert){
      cert.name = name;
      cert.issuer = issuer;
      cert.year = year;
      cert.url = url;
    }
  }else{
    portfolioData.certifications.unshift({ id: generateId('cert'), name, issuer, year, url });
  }

  try{
    await savePortfolioData(portfolioData);
    resetCertForm();
    renderCertList();
    renderDashboard();
  }catch(err){
    portfolioData = previous;
    alert('Gagal menyimpan: ' + err.message);
  }
}

// ---------- BOOTCAMP & TRAINING ----------
function renderBootcampList(){
  const list = document.getElementById('bootcamp-list');
  list.innerHTML = '';

  if(portfolioData.bootcamps.length === 0){
    list.innerHTML = '<p class="empty-note">Belum ada bootcamp/training. Tambahkan lewat form di atas.</p>';
    return;
  }

  portfolioData.bootcamps.forEach(bc => {
    const row = document.createElement('div');
    row.className = 'entry-item';

    const main = document.createElement('div');
    main.className = 'entry-item-main';

    const title = document.createElement('div');
    title.className = 'entry-item-title';
    title.textContent = idText(bc.name);

    const meta = document.createElement('div');
    meta.className = 'entry-item-meta mono';
    meta.textContent = bc.organizer + ' • ' + idText(bc.period);

    main.appendChild(title);
    main.appendChild(meta);

    const actions = document.createElement('div');
    actions.className = 'entry-item-actions';

    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.className = 'btn btn-ghost btn-small';
    editBtn.textContent = 'Edit';
    editBtn.addEventListener('click', () => editBootcampItem(bc.id));

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'btn btn-danger btn-small';
    delBtn.textContent = 'Hapus';
    delBtn.addEventListener('click', () => deleteBootcampItem(bc.id));

    actions.appendChild(editBtn);
    actions.appendChild(delBtn);

    row.appendChild(main);
    row.appendChild(actions);
    list.appendChild(row);
  });
}

function editBootcampItem(id){
  const bc = portfolioData.bootcamps.find(b => b.id === id);
  if(!bc) return;
  document.getElementById('bootcamp-edit-id').value = bc.id;
  document.getElementById('bootcamp-name-id').value = idText(bc.name);
  document.getElementById('bootcamp-name-en').value = enText(bc.name);
  document.getElementById('bootcamp-organizer').value = bc.organizer;
  document.getElementById('bootcamp-period-id').value = idText(bc.period);
  document.getElementById('bootcamp-period-en').value = enText(bc.period);
  document.getElementById('bootcamp-description-id').value = idText(bc.description);
  document.getElementById('bootcamp-description-en').value = enText(bc.description);
  document.getElementById('bootcamp-submit-btn').textContent = 'Update Bootcamp';
  document.getElementById('bootcamp-cancel-btn').style.display = 'inline-flex';
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function resetBootcampForm(){
  document.getElementById('bootcamp-form').reset();
  document.getElementById('bootcamp-edit-id').value = '';
  document.getElementById('bootcamp-submit-btn').textContent = 'Tambah Bootcamp';
  document.getElementById('bootcamp-cancel-btn').style.display = 'none';
}

async function deleteBootcampItem(id){
  if(!confirm('Hapus bootcamp/training ini?')) return;
  const previous = structuredCloneData(portfolioData);
  portfolioData.bootcamps = portfolioData.bootcamps.filter(b => b.id !== id);
  try{
    await savePortfolioData(portfolioData);
    renderBootcampList();
    renderDashboard();
  }catch(err){
    portfolioData = previous;
    alert('Gagal menghapus: ' + err.message);
  }
}

async function handleBootcampSubmit(event){
  event.preventDefault();
  const editId = val('bootcamp-edit-id');
  const name = bilingual(val('bootcamp-name-id'), val('bootcamp-name-en'));
  const organizer = val('bootcamp-organizer');
  const period = bilingual(val('bootcamp-period-id'), val('bootcamp-period-en'));
  const description = bilingual(val('bootcamp-description-id'), val('bootcamp-description-en'));

  const previous = structuredCloneData(portfolioData);

  if(editId){
    const bc = portfolioData.bootcamps.find(b => b.id === editId);
    if(bc){
      bc.name = name;
      bc.organizer = organizer;
      bc.period = period;
      bc.description = description;
    }
  }else{
    portfolioData.bootcamps.unshift({ id: generateId('bc'), name, organizer, period, description });
  }

  try{
    await savePortfolioData(portfolioData);
    resetBootcampForm();
    renderBootcampList();
    renderDashboard();
  }catch(err){
    portfolioData = previous;
    alert('Gagal menyimpan: ' + err.message);
  }
}

// ---------- TOOLS / SKILLSET ----------
function renderToolsList(){
  const list = document.getElementById('tools-list');
  list.innerHTML = '';

  if(portfolioData.tools.length === 0){
    list.innerHTML = '<p class="empty-note">Belum ada kategori tools. Tambahkan lewat form di atas.</p>';
    return;
  }

  portfolioData.tools.forEach(group => {
    const row = document.createElement('div');
    row.className = 'entry-item';

    const main = document.createElement('div');
    main.className = 'entry-item-main';

    const title = document.createElement('div');
    title.className = 'entry-item-title';
    title.textContent = idText(group.category);

    const meta = document.createElement('div');
    meta.className = 'entry-item-meta mono';
    meta.textContent = (group.items && group.items.length)
      ? group.items.map(item => (item && typeof item === 'object') ? item.name : item).join(', ')
      : '(belum ada tools di kategori ini)';

    main.appendChild(title);
    main.appendChild(meta);

    const actions = document.createElement('div');
    actions.className = 'entry-item-actions';

    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.className = 'btn btn-ghost btn-small';
    editBtn.textContent = 'Edit';
    editBtn.addEventListener('click', () => editToolsItem(group.id));

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'btn btn-danger btn-small';
    delBtn.textContent = 'Hapus';
    delBtn.addEventListener('click', () => deleteToolsItem(group.id));

    actions.appendChild(editBtn);
    actions.appendChild(delBtn);

    row.appendChild(main);
    row.appendChild(actions);
    list.appendChild(row);
  });
}

function editToolsItem(id){
  const group = portfolioData.tools.find(t => t.id === id);
  if(!group) return;
  document.getElementById('tools-edit-id').value = group.id;
  document.getElementById('tools-category-id').value = idText(group.category);
  document.getElementById('tools-category-en').value = enText(group.category);
  renderToolItemRows(group.items);
  document.getElementById('tools-submit-btn').textContent = 'Update Kategori';
  document.getElementById('tools-cancel-btn').style.display = 'inline-flex';
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function resetToolsForm(){
  document.getElementById('tools-form').reset();
  document.getElementById('tools-edit-id').value = '';
  renderToolItemRows([]);
  document.getElementById('tools-submit-btn').textContent = 'Tambah Kategori';
  document.getElementById('tools-cancel-btn').style.display = 'none';
}

async function deleteToolsItem(id){
  if(!confirm('Hapus kategori tools ini?')) return;
  const previous = structuredCloneData(portfolioData);
  portfolioData.tools = portfolioData.tools.filter(t => t.id !== id);
  try{
    await savePortfolioData(portfolioData);
    renderToolsList();
    renderDashboard();
  }catch(err){
    portfolioData = previous;
    alert('Gagal menghapus: ' + err.message);
  }
}

async function handleToolsSubmit(event){
  event.preventDefault();
  const editId = val('tools-edit-id');
  const category = bilingual(val('tools-category-id'), val('tools-category-en'));
  const items = collectToolItemsFromRows();

  const previous = structuredCloneData(portfolioData);

  if(editId){
    const group = portfolioData.tools.find(t => t.id === editId);
    if(group){
      group.category = category;
      group.items = items;
    }
  }else{
    portfolioData.tools.unshift({ id: generateId('tc'), category, items });
  }

  try{
    await savePortfolioData(portfolioData);
    resetToolsForm();
    renderToolsList();
    renderDashboard();
  }catch(err){
    portfolioData = previous;
    alert('Gagal menyimpan: ' + err.message);
  }
}

// ---------- EXPORT / RESET ----------
function exportJson(){
  const blob = new Blob([JSON.stringify(portfolioData, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'portfolio-data.json';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

async function resetToDefault(){
  if(!confirm('Kembalikan semua data ke tampilan default? Perubahan yang tersimpan di data.json akan ditimpa.')) return;
  try{
    const defaults = structuredCloneData(DEFAULT_PORTFOLIO_DATA);
    await savePortfolioData(defaults);
    portfolioData = defaults;
    fillHeroForm();
    fillAboutForm();
    resetSpecForm();
    fillContactForm();
    resetWorkForm();
    resetProjectForm();
    resetCertForm();
    resetBootcampForm();
    resetToolsForm();
    renderSpecList();
    renderWorkList();
    renderProjectList();
    renderCertList();
    renderBootcampList();
    renderToolsList();
    renderDashboard();
  }catch(err){
    alert('Gagal reset: ' + err.message);
  }
}

// ---------- LOGIN / LOGOUT ----------
let adminAppInitialized = false;

function showLoginScreen(){
  document.getElementById('login-screen').hidden = false;
  document.getElementById('admin-app').hidden = true;
}

function showAdminApp(){
  document.getElementById('login-screen').hidden = true;
  document.getElementById('admin-app').hidden = false;
}

function setLoginError(message){
  const el = document.getElementById('login-error');
  if(message){
    el.textContent = message;
    el.hidden = false;
  }else{
    el.hidden = true;
  }
}

async function handleLoginSubmit(event){
  event.preventDefault();
  setLoginError('');

  const username = document.getElementById('login-username').value.trim();
  const password = document.getElementById('login-password').value;
  const submitBtn = document.getElementById('login-submit-btn');
  submitBtn.disabled = true;
  submitBtn.textContent = 'Memeriksa...';

  try{
    const res = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });
    const json = await res.json().catch(() => ({}));

    if(!res.ok || !json.success){
      setLoginError(json.error || 'Username atau password salah!');
      return;
    }

    localStorage.setItem(ADMIN_TOKEN_KEY, json.token);
    document.getElementById('login-form').reset();
    showAdminApp();
    await initAdminApp();
  }catch(err){
    setLoginError('Tidak bisa terhubung ke server. Coba lagi.');
  }finally{
    submitBtn.disabled = false;
    submitBtn.textContent = 'Login';
  }
}

async function handleLogout(){
  const token = localStorage.getItem(ADMIN_TOKEN_KEY);
  localStorage.removeItem(ADMIN_TOKEN_KEY);
  showLoginScreen();
  if(token){
    fetch('/api/logout', { method: 'POST', headers: { 'Authorization': 'Bearer ' + token } }).catch(() => {});
  }
}

// Cek token tersimpan di localStorage masih valid (bisa saja server sudah
// di-restart sejak login terakhir) sebelum menampilkan dashboard.
async function verifyStoredSession(){
  const token = localStorage.getItem(ADMIN_TOKEN_KEY);
  if(!token) return false;
  try{
    const res = await fetch('/api/verify', { headers: { 'Authorization': 'Bearer ' + token } });
    if(res.ok) return true;
    localStorage.removeItem(ADMIN_TOKEN_KEY);
    return false;
  }catch(err){
    // Server tidak terjangkau — anggap token masih berlaku supaya admin
    // tidak ter-logout paksa hanya karena masalah jaringan sesaat.
    return true;
  }
}

// ---------- INIT ----------
async function initAdminApp(){
  if(adminAppInitialized) return;
  adminAppInitialized = true;

  portfolioData = await loadPortfolioData();

  fillHeroForm();
  fillAboutForm();
  renderSpecList();
  fillContactForm();
  renderWorkList();
  renderProjectList();
  renderCertList();
  renderBootcampList();
  renderToolsList();
  renderToolItemRows([]);
  renderDashboard();
  renderFooterBarcode();

  document.getElementById('hero-form').addEventListener('submit', handleHeroSubmit);
  document.getElementById('project-image-file').addEventListener('change', handleProjectImageFileChange);
  document.getElementById('about-form').addEventListener('submit', handleAboutSubmit);
  document.getElementById('spec-form').addEventListener('submit', handleSpecSubmit);
  document.getElementById('spec-cancel-btn').addEventListener('click', resetSpecForm);
  document.getElementById('contact-info-form').addEventListener('submit', handleContactSubmit);
  document.getElementById('work-form').addEventListener('submit', handleWorkSubmit);
  document.getElementById('work-cancel-btn').addEventListener('click', resetWorkForm);
  document.getElementById('project-form').addEventListener('submit', handleProjectSubmit);
  document.getElementById('project-cancel-btn').addEventListener('click', resetProjectForm);
  document.getElementById('cert-form').addEventListener('submit', handleCertSubmit);
  document.getElementById('cert-cancel-btn').addEventListener('click', resetCertForm);
  document.getElementById('bootcamp-form').addEventListener('submit', handleBootcampSubmit);
  document.getElementById('bootcamp-cancel-btn').addEventListener('click', resetBootcampForm);
  document.getElementById('tools-form').addEventListener('submit', handleToolsSubmit);
  document.getElementById('tools-cancel-btn').addEventListener('click', resetToolsForm);
  document.getElementById('tools-add-item-btn').addEventListener('click', () => {
    document.getElementById('tools-items-rows').appendChild(createToolItemRow(null));
  });
  document.getElementById('contact-social-add-btn').addEventListener('click', () => {
    document.getElementById('contact-social-links-rows').appendChild(createSocialLinkRow(null));
  });
  wireIconUpload(
    document.getElementById('contact-icon-email-file'),
    document.getElementById('contact-icon-email'),
    document.getElementById('contact-icon-email-status')
  );
  wireIconUpload(
    document.getElementById('contact-icon-whatsapp-file'),
    document.getElementById('contact-icon-whatsapp'),
    document.getElementById('contact-icon-whatsapp-status')
  );
  wireIconUpload(
    document.getElementById('contact-icon-location-file'),
    document.getElementById('contact-icon-location'),
    document.getElementById('contact-icon-location-status')
  );
  document.getElementById('btn-export').addEventListener('click', exportJson);
  document.getElementById('btn-reset').addEventListener('click', resetToDefault);

  document.querySelectorAll('.admin-nav-item').forEach(btn => {
    btn.addEventListener('click', () => switchView(btn.getAttribute('data-view')));
  });
  const initialView = (window.location.hash || '').replace('#', '') || 'dashboard';
  switchView(initialView);
}

document.addEventListener('DOMContentLoaded', async () => {
  document.getElementById('login-form').addEventListener('submit', handleLoginSubmit);
  document.getElementById('btn-logout').addEventListener('click', handleLogout);

  const authenticated = await verifyStoredSession();
  if(authenticated){
    showAdminApp();
    await initAdminApp();
  }else{
    showLoginScreen();
  }
});
