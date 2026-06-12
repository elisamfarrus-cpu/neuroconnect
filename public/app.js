let state = { user: null, page: 'login', map: null, markers: [], chatUser: null, interestsList: [], curiositiesList: [], connections: [], pendingConnections: [], conversations: [] }

function $(id) { return document.getElementById(id) }
function render(html) { document.getElementById('app').innerHTML = html; setupToggleButtons() }

function safeParse(str, def = {}) {
  if (!str) return def
  if (typeof str === 'object') return str
  try { return JSON.parse(str) } catch { return def }
}

function syncToggleVisual(btn) {
  const cb = btn.querySelector('input[type="checkbox"]')
  if (!cb) return
  const isWarning = btn.dataset.style === 'warning'
  btn.classList.toggle('btn-primary', cb.checked && !isWarning)
  btn.classList.toggle('btn-outline-primary', !cb.checked && !isWarning)
  btn.classList.toggle('btn-warning', cb.checked && isWarning)
  btn.classList.toggle('btn-outline-warning', !cb.checked && isWarning)
  if (cb.checked && !isWarning) { btn.style.background = '#6C63FF'; btn.style.borderColor = '#6C63FF' }
  else if (!isWarning) { btn.style.background = ''; btn.style.borderColor = '' }
}

function setupToggleButtons() {
  document.querySelectorAll('.btn-toggle').forEach(btn => {
    btn.removeEventListener('click', syncToggleVisual)
    btn.addEventListener('click', function(e) {
      setTimeout(() => syncToggleVisual(this), 0)
    })
  })
}
function go(page) { state.page = page; router() }

const neurotypes = [
  { id: 'tea', label: 'Trastorno del Espectro Autista (TEA) — Asperger, Autismo', color: '#6C63FF' },
  { id: 'tea-n1', label: 'TEA Nivel 1 (antes Asperger)', color: '#7B73FF' },
  { id: 'tea-n2', label: 'TEA Nivel 2', color: '#5A52E0' },
  { id: 'tea-n3', label: 'TEA Nivel 3', color: '#4A42CC' },
  { id: 'adhd', label: 'TDAH — Déficit de Atención e Hiperactividad', color: '#FF6B6B' },
  { id: 'adhd-i', label: 'TDAH — Tipo Inatento (TDA)', color: '#FF8585' },
  { id: 'adhd-h', label: 'TDAH — Tipo Hiperactivo-Impulsivo', color: '#E55555' },
  { id: 'adhd-c', label: 'TDAH — Tipo Combinado', color: '#CC4444' },
  { id: 'dyslexia', label: 'Dislexia', color: '#4ECDC4' },
  { id: 'dysgraphia', label: 'Disgrafía', color: '#45B7AA' },
  { id: 'dyscalculia', label: 'Discalculia', color: '#A8E6CF' },
  { id: 'dyspraxia', label: 'Dispraxia / Trastorno del Desarrollo de la Coordinación', color: '#FFE66D' },
  { id: 'dysorthography', label: 'Disortografía', color: '#3DA89C' },
  { id: 'tourette', label: 'Síndrome de Tourette / Trastorno de Tics', color: '#FF8A5C' },
  { id: 'ocd', label: 'Trastorno Obsesivo-Compulsivo (TOC)', color: '#E67E22' },
  { id: 'ocpd', label: 'Trastorno de la Personalidad Obsesivo-Compulsiva', color: '#D35400' },
  { id: 'anxiety', label: 'Trastorno de Ansiedad Generalizada (TAG)', color: '#F1C40F' },
  { id: 'social-anxiety', label: 'Trastorno de Ansiedad Social / Fobia Social', color: '#F39C12' },
  { id: 'panic', label: 'Trastorno de Pánico / Crisis de Angustia', color: '#E67E22' },
  { id: 'depression', label: 'Trastorno Depresivo Mayor', color: '#5D6D7E' },
  { id: 'dysthymia', label: 'Distimia (Depresión Persistente)', color: '#7F8C8D' },
  { id: 'bipolar', label: 'Trastorno Bipolar Tipo I', color: '#9B59B6' },
  { id: 'bipolar-ii', label: 'Trastorno Bipolar Tipo II', color: '#8E44AD' },
  { id: 'cyclothymia', label: 'Ciclotimia', color: '#A569BD' },
  { id: 'bpd', label: 'Trastorno Límite de la Personalidad (TLP / BPD)', color: '#E91E63' },
  { id: 'avpd', label: 'Trastorno de la Personalidad por Evitación', color: '#C2185B' },
  { id: 'szpd', label: 'Trastorno de la Personalidad Esquizoide', color: '#7B7D7D' },
  { id: 'stpd', label: 'Trastorno de la Personalidad Esquizotípico', color: '#616A6B' },
  { id: 'ppd', label: 'Trastorno de la Personalidad Paranoide', color: '#A93226' },
  { id: 'hpd', label: 'Trastorno de la Personalidad Histriónica', color: '#D7BDE2' },
  { id: 'npd', label: 'Trastorno de la Personalidad Narcisista', color: '#F5B041' },
  { id: 'sensitive', label: 'Alta Sensibilidad (PAS / SPS)', color: '#DDA0DD' },
  { id: 'savant', label: 'Síndrome de Savant', color: '#BB8FCE' },
  { id: 'spd', label: 'Trastorno del Procesamiento Sensorial', color: '#48C9B0' },
  { id: 'misophonia', label: 'Misofonía (Hipersensibilidad a Sonidos)', color: '#1ABC9C' },
  { id: 'aphasia', label: 'Afasia', color: '#3498DB' },
  { id: 'alexithymia', label: 'Alexitimia (Dificultad para identificar emociones)', color: '#2E86C1' },
  { id: 'prosopagnosia', label: 'Prosopagnosia (Ceguera facial)', color: '#2874A6' },
  { id: 'nld', label: 'Trastorno de Aprendizaje No Verbal (TANV)', color: '#1F618D' },
  { id: 'sli', label: 'Trastorno Específico del Lenguaje (TEL)', color: '#0E6655' },
  { id: 'apraxia', label: 'Apraxia del Habla', color: '#148F77' },
  { id: 'intellectual', label: 'Discapacidad Intelectual (DI)', color: '#7FB3D8' },
  { id: 'down', label: 'Síndrome de Down (Trisomía 21)', color: '#85C1E9' },
  { id: 'williams', label: 'Síndrome de Williams', color: '#AED6F1' },
  { id: 'angelman', label: 'Síndrome de Angelman', color: '#D4E6F1' },
  { id: 'rett', label: 'Síndrome de Rett', color: '#EBF5FB' },
  { id: 'fragilex', label: 'Síndrome X Frágil', color: '#B2BABB' },
  { id: 'turner', label: 'Síndrome de Turner', color: '#ABB2B9' },
  { id: 'klinefelter', label: 'Síndrome de Klinefelter', color: '#99A3A4' },
  { id: 'pda', label: 'Trastorno de Procesamiento Auditivo (TPA)', color: '#F0B27A' },
  { id: 'synesthesia', label: 'Sinestesia', color: '#FFA07A' },
  { id: 'ehlers-danlos', label: 'Síndrome de Ehlers-Danlos (asociado a neurodivergencia)', color: '#CD6155' },
  { id: 'mcas', label: 'Activación Mastocitaria (MCAS, comorbilidad común)', color: '#EC7063' },
  { id: 'dcd', label: 'Trastorno del Desarrollo de la Coordinación (DCD)', color: '#F8C471' },
  { id: 'other', label: 'Otra neurodivergencia / Prefiero no decirlo', color: '#95B8D1' },
]

const genders = [
  'Hombre', 'Mujer', 'No binario', 'Género fluido', 'Agénero',
  'Bigénero', 'Trigénero', 'Pangénero', 'Demiboy', 'Demigirl',
  'Andrógino', 'Neutrois', 'Género queer', 'Intersexual',
  'Género no conforme', 'Two-Spirit', 'Persona trans',
  'Prefiero no decirlo', 'Otro'
]

const sexualOrientations = [
  'Heterosexual', 'Homosexual (Gay)', 'Homosexual (Lesbiana)', 'Bisexual',
  'Pansexual', 'Asexual', 'Demisexual', 'Arromántico', 'Graysexual',
  'Polisexual', 'Queer', 'Cuestionando / Explorando',
  'Heteroflexible', 'Homoflexible', 'Sapiossexual', 'Lithsexual',
  'Autosexual', 'Recíproco', 'Prefiero no decirlo', 'Otro'
]

const communities = [
  'Andalucía', 'Aragón', 'Asturias', 'Islas Baleares', 'Canarias', 'Cantabria',
  'Castilla-La Mancha', 'Castilla y León', 'Cataluña', 'Comunidad Valenciana',
  'Extremadura', 'Galicia', 'La Rioja', 'Madrid', 'Murcia', 'Navarra', 'País Vasco',
  'Ceuta', 'Melilla'
]

function router() {
  if (API.token && !state.user) {
    API.getMe().then(u => { state.user = u; go(state.page) }).catch(() => { API.token = null; localStorage.removeItem('token'); go('login') })
    return
  }
  if (!API.token) { loginPage(); return }

  switch (state.page) {
    case 'explore': explorePage(); break
    case 'profile': profilePage(); break
    case 'chat': chatPage(); break
    case 'connections': connectionsPage(); break
    default: explorePage()
  }
}

function navBar() {
  return `
    <nav class="navbar navbar-expand-lg navbar-dark sticky-top" style="background:linear-gradient(135deg,#6C63FF,#4A42CC)">
      <div class="container-fluid">
        <a class="navbar-brand fw-bold" href="#" onclick="go('explore')">
          <span class="fs-4">🧠</span> NeuroConnect
        </a>
        <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navMain">
          <span class="navbar-toggler-icon"></span>
        </button>
        <div class="collapse navbar-collapse" id="navMain">
          <ul class="navbar-nav ms-auto">
            <li class="nav-item"><a class="nav-link ${state.page==='explore'?'active':''}" href="#" onclick="go('explore')">🗺 Mapa</a></li>
            <li class="nav-item"><a class="nav-link ${state.page==='connections'?'active':''}" href="#" onclick="go('connections')">🤝 Conexiones</a></li>
            <li class="nav-item"><a class="nav-link ${state.page==='chat'?'active':''}" href="#" onclick="go('chat')">💬 Mensajes</a></li>
            <li class="nav-item"><a class="nav-link ${state.page==='profile'?'active':''}" href="#" onclick="go('profile')">👤 Perfil</a></li>
            <li class="nav-item"><a class="nav-link text-danger fw-bold" href="#" onclick="logout()">🚪 Salir</a></li>
          </ul>
        </div>
      </div>
    </nav>
  `
}

// ============ LOGIN ============
function loginPage() {
  render(`
    <div class="min-vh-100 d-flex align-items-center justify-content-center" style="background:linear-gradient(135deg,#F5F3FF,#E8E6F0)">
      <div class="card shadow-lg border-0" style="max-width:440px;width:100%;border-radius:16px">
        <div class="card-body p-4 p-md-5 text-center">
          <div class="fs-1 mb-2">🧠</div>
          <h1 class="fw-bold" style="color:#6C63FF">NeuroConnect</h1>
          <p class="text-muted mb-4">Conecta con personas neurodivergentes en España</p>

          <div id="auth-form">
            <div class="mb-3 text-start">
              <label class="form-label fw-semibold">Email</label>
              <input type="email" id="login-email" class="form-control" placeholder="tu@email.com">
            </div>
            <div class="mb-3 text-start">
              <label class="form-label fw-semibold">Contraseña</label>
              <input type="password" id="login-pass" class="form-control" placeholder="••••••••">
            </div>
            <button class="btn btn-primary w-100 py-2 fw-bold" style="background:#6C63FF;border-color:#6C63FF" onclick="login()">Entrar</button>
            <p class="mt-3 mb-0 text-muted">¿No tienes cuenta? <a href="#" onclick="showRegister()">Regístrate</a></p>
          </div>

          <div id="register-form" class="d-none">
            <div class="mb-2 text-start">
              <label class="form-label fw-semibold">Email</label>
              <input type="email" id="reg-email" class="form-control" placeholder="tu@email.com">
            </div>
            <div class="row g-2">
              <div class="col-6"><div class="mb-2 text-start"><label class="form-label fw-semibold">Usuario</label><input type="text" id="reg-username" class="form-control" placeholder="usuario123"></div></div>
              <div class="col-6"><div class="mb-2 text-start"><label class="form-label fw-semibold">Nombre</label><input type="text" id="reg-name" class="form-control" placeholder="Tu nombre"></div></div>
            </div>
            <div class="mb-2 text-start">
              <label class="form-label fw-semibold">Contraseña</label>
              <input type="password" id="reg-pass" class="form-control" placeholder="••••••••">
            </div>
            <div class="row g-2 mb-3">
              <div class="col-6">
                <div class="text-start"><label class="form-label fw-semibold">Año nac.</label>
                  <input type="number" id="reg-year" class="form-control" placeholder="1990"></div>
              </div>
              <div class="col-6">
                <div class="text-start"><label class="form-label fw-semibold">Género</label>
                  <select id="reg-gender" class="form-select"><option value="">Selecciona...</option>${genders.map(g=>`<option value="${g}">${g}</option>`).join('')}</select></div>
              </div>
            </div>
            <div class="mb-3 text-start">
              <label class="form-label fw-semibold">Orientación sexual</label>
              <select id="reg-orientation" class="form-select"><option value="">Selecciona...</option>${sexualOrientations.map(o=>`<option value="${o}">${o}</option>`).join('')}</select>
            </div>
            <div class="mb-3 text-start">
              <label class="form-label fw-semibold">Neurodivergencia principal</label>
              <select id="reg-neuro" class="form-select" size="5" style="height:auto">
                ${neurotypes.map(n => `<option value="${n.id}">${n.label}</option>`).join('')}
              </select>
            </div>
            <button class="btn btn-primary w-100 py-2 fw-bold" style="background:#6C63FF;border-color:#6C63FF" onclick="register()">Crear cuenta 🚀</button>
            <p class="mt-3 mb-0 text-muted">¿Ya tienes cuenta? <a href="#" onclick="showLogin()">Entrar</a></p>
          </div>
        </div>
      </div>
    </div>
  `)
  document.getElementById('register-form')?.classList.add('d-none')
  document.getElementById('auth-form')?.classList.remove('d-none')
}

function showRegister() { document.getElementById('auth-form').classList.add('d-none'); document.getElementById('register-form').classList.remove('d-none') }
function showLogin() { document.getElementById('auth-form').classList.remove('d-none'); document.getElementById('register-form').classList.add('d-none') }

async function login() {
  try {
    const data = await API.login(document.getElementById('login-email').value, document.getElementById('login-pass').value)
    API.token = data.token; localStorage.setItem('token', data.token); state.user = data.user; go('explore')
  } catch (e) { alert(e.message) }
}

async function register() {
  try {
    const res = await API.register({
      email: document.getElementById('reg-email').value,
      username: document.getElementById('reg-username').value,
      password: document.getElementById('reg-pass').value,
      displayName: document.getElementById('reg-name').value,
      birthYear: parseInt(document.getElementById('reg-year').value) || null,
      gender: document.getElementById('reg-gender').value || null,
      sexualOrientation: document.getElementById('reg-orientation').value || null,
      neurotype: document.getElementById('reg-neuro').value || null,
    })
    API.token = res.token; localStorage.setItem('token', res.token); state.user = res.user; go('profile')
  } catch (e) { alert(e.message) }
}

function logout() { API.token = null; localStorage.removeItem('token'); state.user = null; go('login') }

// ============ EXPLORE ============
async function explorePage() {
  if (!state.interestsList.length) state.interestsList = await API.getInterests()

  render(`
    ${navBar()}
    <div class="container-fluid p-0 d-flex" style="height:calc(100vh - 56px)">
      <div class="col-12 col-md-4 col-lg-3 p-3 overflow-auto border-end bg-white">
        <h5 class="fw-bold mb-3" style="color:#6C63FF">🔍 Explorar</h5>

        <div class="mb-3">
          <label class="fw-semibold small text-uppercase text-muted">Ubicación</label>
          <select id="filter-community" class="form-select form-select-sm mb-1" onchange="applyFilters()">
            <option value="">Toda España</option>
            ${communities.map(c => `<option value="${c}">${c}</option>`).join('')}
          </select>
          <input type="text" id="filter-city" class="form-control form-control-sm mb-1" placeholder="Ciudad" onchange="applyFilters()">
          <div class="form-check mb-1">
            <input class="form-check-input" type="checkbox" id="filter-nearby" onchange="toggleNearby()">
            <label class="form-check-label small">Cerca de mí</label>
          </div>
          <div id="radius-control" class="d-none mb-2">
            <label class="small">Radio: <span id="radius-value">50</span> km</label>
            <input type="range" class="form-range" min="5" max="200" value="50" id="filter-radius" oninput="radiusValue.textContent=this.value; applyFilters()">
          </div>
        </div>

        <div class="mb-3">
          <label class="fw-semibold small text-uppercase text-muted">Neurodivergencia</label>
              <select id="filter-neuro" class="form-select form-select-sm" size="6" style="height:auto;font-size:0.75rem" onchange="applyFilters()">
            <option value="">Todas</option>
            ${neurotypes.map(n => `<option value="${n.id}" style="padding:2px 4px">${n.label}</option>`).join('')}
          </select>
        </div>

        <hr>
        <div id="explore-results">
          <p class="text-muted small text-center my-4">Usa los filtros para encontrar personas ✨</p>
        </div>
      </div>
      <div class="d-none d-md-block col-md-8 col-lg-9" id="map" style="height:100%"></div>
    </div>
  `)

  initMap()
  applyFilters()
}

let userPosition = null
let exploreMap = null
let exploreMarkers = []

function toggleNearby() {
  const cb = document.getElementById('filter-nearby')
  document.getElementById('radius-control').classList.toggle('d-none', !cb.checked)
  if (cb.checked && navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(pos => {
      userPosition = { lat: pos.coords.latitude, lng: pos.coords.longitude }
      applyFilters()
    }, () => { cb.checked = false; alert('No se pudo obtener tu ubicación') })
  } else { userPosition = null; applyFilters() }
}

function initMap() {
  setTimeout(() => {
    const el = document.getElementById('map')
    if (!el) return
    exploreMap = L.map('map').setView([40.4168, -3.7038], 6)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '© OpenStreetMap', maxZoom: 18 }).addTo(exploreMap)
  }, 150)
}

async function applyFilters() {
  const params = {}
  const community = document.getElementById('filter-community')?.value
  const city = document.getElementById('filter-city')?.value
  const neuro = document.getElementById('filter-neuro')?.value
  if (community) params.community = community
  if (city) params.city = city
  if (neuro) params.neurotype = neuro
  if (userPosition) { params.lat = userPosition.lat; params.lng = userPosition.lng; params.radiusKm = document.getElementById('filter-radius')?.value || 50 }
  try {
    const data = await API.exploreNearby(params)
    renderResults(data.users)
    renderMarkers(data.users)
  } catch (e) { console.error(e) }
}

function renderResults(users) {
  const container = document.getElementById('explore-results')
  if (!container) return
  if (!users.length) { container.innerHTML = '<p class="text-muted small text-center my-4">🔍 No se encontraron personas</p>'; return }
  container.innerHTML = users.map(u => {
    const ntype = neurotypes.find(n => n.id === u.neurotype)
    const color = ntype ? ntype.color : '#95B8D1'
    const loc = [u.city, u.province, u.community].filter(Boolean).join(', ')
    const photo = u.photo ? `<img src="${u.photo}" class="rounded-circle me-2" style="width:40px;height:40px;object-fit:cover">` :
      `<div class="rounded-circle me-2 d-inline-flex align-items-center justify-content-center fw-bold text-white" style="width:40px;height:40px;background:${color};font-size:1.1rem">${(u.display_name||u.username)[0].toUpperCase()}</div>`
    return `<div class="d-flex align-items-center p-2 rounded mb-1 user-card" role="button" onclick="showUserDetail('${u.id}')">
      ${photo}
      <div class="ms-1">
        <strong class="small">${u.display_name||u.username}</strong>
        <span class="badge rounded-pill" style="background:${color}20;color:${color};font-size:0.65rem">${ntype?ntype.label.split('—')[0].trim():u.neurotype}</span>
        <div class="small text-muted">📍 ${loc||'Sin ubicación'}</div>
      </div>
    </div>`
  }).join('')
}

function renderMarkers(users) {
  if (!exploreMap) return
  exploreMarkers.forEach(m => exploreMap.removeLayer(m)); exploreMarkers = []
  if (userPosition) L.circleMarker([userPosition.lat, userPosition.lng], { radius: 8, color: '#6C63FF', fillColor: '#6C63FF', fillOpacity: 0.5 }).addTo(exploreMap).bindTooltip('Tu ubicación')
  users.forEach(u => {
    if (!u.lat||!u.lng) return
    const ntype = neurotypes.find(n => n.id === u.neurotype); const color = ntype ? ntype.color : '#95B8D1'
    const m = L.circleMarker([u.lat, u.lng], { radius: 10, color, fillColor: color, fillOpacity: 0.7 }).addTo(exploreMap)
    m.bindTooltip(u.display_name||u.username); m.on('click', () => showUserDetail(u.id)); exploreMarkers.push(m)
  })
  if (exploreMarkers.length) exploreMap.fitBounds(L.featureGroup(exploreMarkers).getBounds().pad(0.1))
}

async function showUserDetail(userId) {
  try {
    const u = await API.getUser(userId)
    const ntype = neurotypes.find(n => n.id === u.neurotype); const color = ntype ? ntype.color : '#95B8D1'
    const commStyle = safeParse(u.communication_style)
    const photo = u.photo ? `<img src="${u.photo}" class="rounded-circle mb-2" style="width:80px;height:80px;object-fit:cover">` :
      `<div class="rounded-circle mb-2 mx-auto d-flex align-items-center justify-content-center fw-bold text-white" style="width:80px;height:80px;background:${color};font-size:2rem">${(u.display_name||u.username)[0].toUpperCase()}</div>`

    const overlay = document.createElement('div')
    overlay.className = 'modal fade show d-block'
    overlay.style.background = 'rgba(0,0,0,0.5)'
    overlay.innerHTML = `
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content" style="border-top:4px solid ${color};border-radius:12px">
          <div class="modal-header border-0 pb-0">
            <button type="button" class="btn-close" onclick="this.closest('.modal').remove()"></button>
          </div>
          <div class="modal-body text-center">
            ${photo}
            <h5 class="fw-bold mt-1">${u.display_name||u.username}</h5>
            <span class="badge rounded-pill mb-2" style="background:${color};color:#fff">${ntype?ntype.label:u.neurotype}</span>
            ${u.gender ? `<span class="badge bg-light text-dark me-1">${u.gender}</span>` : ''}
            ${u.sexual_orientation ? `<span class="badge bg-light text-dark">${u.sexual_orientation}</span>` : ''}
            ${u.bio ? `<p class="text-muted small mt-2">${u.bio}</p>` : ''}
            <div class="small text-muted">${u.city ? `📍 ${[u.city,u.province,u.community].filter(Boolean).join(', ')}` : ''}</div>
            ${u.interests?.length ? `<div class="mt-2 d-flex flex-wrap gap-1 justify-content-center">${u.interests.map(i => `<span class="badge" style="background:#F5F3FF;color:#6C63FF">${i.name}</span>`).join('')}</div>` : ''}
            ${u.curiosities?.length ? `<div class="mt-2"><small class="text-muted fw-semibold">✨ Curiosidades:</small><div class="d-flex flex-wrap gap-1 justify-content-center mt-1">${u.curiosities.map(c => `<span class="badge bg-warning text-dark">${c.name}</span>`).join('')}</div></div>` : ''}
            ${commStyle.direct ? '<div class="mt-2 small text-muted"><span class="badge bg-info text-white">💬 Directo</span></div>' : ''}
            ${commStyle.patience ? '<div class="mt-2 small text-muted"><span class="badge bg-success text-white">⏳ Paciencia</span></div>' : ''}
            ${commStyle.visual ? '<div class="mt-2 small text-muted"><span class="badge bg-warning text-dark">🎨 Visual</span></div>' : ''}
            ${commStyle.writing ? '<div class="mt-2 small text-muted"><span class="badge bg-secondary text-white">✍️ Escrito</span></div>' : ''}
            <div class="d-flex gap-2 justify-content-center mt-3">
              <button class="btn btn-primary btn-sm fw-bold" style="background:#6C63FF;border-color:#6C63FF" onclick="sendConnectionRequest('${u.id}'); this.closest('.modal').remove()">Conectar</button>
              <button class="btn btn-outline-primary btn-sm" onclick="openChatWith('${u.id}'); this.closest('.modal').remove()">Mensaje</button>
            </div>
          </div>
        </div>
      </div>`
    document.body.appendChild(overlay)
  } catch (e) { alert(e.message) }
}

async function sendConnectionRequest(userId) { try { await API.requestConnection(userId); alert('✅ Solicitud enviada') } catch(e) { alert(e.message) } }

// ============ PROFILE ============
async function profilePage() {
  const u = state.user
  if (!state.interestsList.length) state.interestsList = await API.getInterests()
  const curiositiesList = state.curiositiesList.length ? state.curiositiesList : (state.curiositiesList = await API.getCuriosities())

  const photoHtml = u.photo ? `<img src="${u.photo}?${Date.now()}" class="rounded-circle" style="width:100px;height:100px;object-fit:cover">` :
    `<div class="rounded-circle bg-primary d-inline-flex align-items-center justify-content-center fw-bold text-white" style="width:100px;height:100px;font-size:2.5rem">${(u.display_name||u.username)[0].toUpperCase()}</div>`

  render(`
    ${navBar()}
    <div class="container py-4" style="max-width:720px">
      <div class="card shadow-sm border-0" style="border-radius:12px">
        <div class="card-body p-4">
          <h4 class="fw-bold mb-4" style="color:#6C63FF">✏️ Tu perfil</h4>

          <!-- Photo -->
          <div class="text-center mb-4">
            ${photoHtml}
            <div class="mt-2">
              <label class="btn btn-outline-primary btn-sm" style="cursor:pointer">📷 Cambiar foto<input type="file" id="photo-upload" accept="image/*" style="display:none" onchange="uploadPhoto()"></label>
              ${u.photo ? '<button class="btn btn-outline-danger btn-sm ms-1" onclick="removePhoto()">🗑 Eliminar</button>' : ''}
            </div>
          </div>

          <div class="row g-3">
            <div class="col-md-6">
              <label class="form-label fw-semibold">Nombre visible</label>
              <input type="text" id="prof-name" class="form-control" value="${u.display_name||''}">
            </div>
            <div class="col-md-3">
              <label class="form-label fw-semibold">Año nacimiento</label>
              <input type="number" id="prof-year" class="form-control" value="${u.birth_year||''}" min="1900" max="2026">
            </div>
            <div class="col-md-3">
              <label class="form-label fw-semibold">Género</label>
              <select id="prof-gender" class="form-select"><option value="">Selecciona...</option>${genders.map(g=>`<option value="${g}" ${u.gender===g?'selected':''}>${g}</option>`).join('')}</select>
            </div>
          </div>

          <div class="mt-3">
            <label class="form-label fw-semibold">Orientación sexual</label>
            <select id="prof-orientation" class="form-select"><option value="">Selecciona...</option>${sexualOrientations.map(o=>`<option value="${o}" ${u.sexual_orientation===o?'selected':''}>${o}</option>`).join('')}</select>
          </div>

          <div class="mt-3">
            <label class="form-label fw-semibold">Biografía</label>
            <textarea id="prof-bio" class="form-control" rows="3" placeholder="Cuéntanos sobre ti...">${u.bio||''}</textarea>
          </div>

          <hr class="my-4">
          <h5 class="fw-bold" style="color:#6C63FF">🧠 Perfil de neurodivergencia</h5>
          <div class="row g-3 mt-1">
            <div class="col-md-8">
              <label class="form-label fw-semibold">Tipo</label>
              <select id="prof-neuro" class="form-select" size="5" style="height:auto">
                ${neurotypes.map(n => `<option value="${n.id}" ${u.neurotype===n.id?'selected':''}>${n.label}</option>`).join('')}
              </select>
            </div>
            <div class="col-md-4">
              <label class="form-label fw-semibold">Subtipo / Detalles</label>
              <input type="text" id="prof-subtype" class="form-control" value="${u.subtype||''}" placeholder="TEA nivel 1, TDAH combinado...">
              <label class="form-label fw-semibold mt-2">Año diagnóstico</label>
              <input type="number" id="prof-diagnosis" class="form-control" value="${u.diagnosis_year||''}" min="1950" max="2026">
            </div>
          </div>

          <div class="mt-3">
            <label class="fw-semibold">Preferencias de comunicación</label>
            <div class="d-flex flex-wrap gap-2 mt-1">
              <div class="form-check form-check-inline"><input class="form-check-input" type="checkbox" id="comm-direct" ${safeParse(u.communication_style).direct?'checked':''}><label class="form-check-label small">Directo</label></div>
              <div class="form-check form-check-inline"><input class="form-check-input" type="checkbox" id="comm-patience" ${safeParse(u.communication_style).patience?'checked':''}><label class="form-check-label small">Paciencia</label></div>
              <div class="form-check form-check-inline"><input class="form-check-input" type="checkbox" id="comm-visual" ${safeParse(u.communication_style).visual?'checked':''}><label class="form-check-label small">Visual</label></div>
              <div class="form-check form-check-inline"><input class="form-check-input" type="checkbox" id="comm-writing" ${safeParse(u.communication_style).writing?'checked':''}><label class="form-check-label small">Escrito</label></div>
            </div>
          </div>

          <hr class="my-4">
          <h5 class="fw-bold" style="color:#6C63FF">📍 Ubicación</h5>
          <div class="row g-3 mt-1">
            <div class="col-md-6">
              <label class="form-label fw-semibold">Comunidad Autónoma</label>
              <select id="prof-community" class="form-select"><option value="">Selecciona...</option>${communities.map(c=>`<option value="${c}" ${u.community===c?'selected':''}>${c}</option>`).join('')}</select>
            </div>
            <div class="col-md-6"><label class="form-label fw-semibold">Provincia</label><input type="text" id="prof-province" class="form-control" value="${u.province||''}"></div>
            <div class="col-md-6"><label class="form-label fw-semibold">Ciudad</label><input type="text" id="prof-city" class="form-control" value="${u.city||''}"></div>
            <div class="col-md-6"><label class="form-label fw-semibold">Barrio / Zona</label><input type="text" id="prof-neighborhood" class="form-control" value="${u.neighborhood||''}"></div>
          </div>
          <div class="form-check mt-2"><input class="form-check-input" type="checkbox" id="prof-show-exact" ${u.show_exact?'checked':''}><label class="form-check-label small">Mostrar ubicación exacta en el mapa</label></div>
          <div class="mt-2"><label class="form-label small">Radio: <span id="prof-radius-display">${u.radius_km||50}</span> km</label><input type="range" class="form-range" min="5" max="200" value="${u.radius_km||50}" id="prof-radius" oninput="profRadiusDisplay.textContent=this.value"></div>

          <hr class="my-4">
          <h5 class="fw-bold" style="color:#6C63FF">🎯 Intereses</h5>
          <div class="d-flex flex-wrap gap-2 mt-2">
            ${state.interestsList.map(i => `<label class="btn btn-sm btn-toggle rounded-pill ${(u.interests||[]).some(ui=>ui.id===i.id)?'btn-primary':'btn-outline-primary'}" ${(u.interests||[]).some(ui=>ui.id===i.id)?'style="background:#6C63FF;border-color:#6C63FF"':''}><input type="checkbox" value="${i.id}" ${(u.interests||[]).some(ui=>ui.id===i.id)?'checked':''} style="position:absolute;opacity:0;width:0;height:0"> ${i.name}</label>`).join('')}
          </div>

          <hr class="my-4">
          <h5 class="fw-bold" style="color:#6C63FF">✨ Curiosidades sobre ti</h5>
          <p class="small text-muted">Selecciona todas las que apliquen</p>
          <div class="d-flex flex-wrap gap-2">
            ${curiositiesList.map(c => `<label class="btn btn-sm btn-toggle rounded-pill ${(u.curiosities||[]).some(uc=>uc.id===c.id)?'btn-warning':'btn-outline-warning'}" data-style="warning"><input type="checkbox" value="${c.id}" ${(u.curiosities||[]).some(uc=>uc.id===c.id)?'checked':''} style="position:absolute;opacity:0;width:0;height:0"> ${c.name}</label>`).join('')}
          </div>

          <div class="mt-4 d-flex gap-2">
            <button class="btn fw-bold px-4" style="background:#6C63FF;color:#fff;border-color:#6C63FF" onclick="saveProfile()">💾 Guardar perfil</button>
          </div>
        </div>
      </div>
    </div>
  `)
}

async function uploadPhoto() {
  const file = document.getElementById('photo-upload').files[0]
  if (!file) return
  const fd = new FormData(); fd.append('photo', file)
  try {
    const res = await API.uploadPhoto(fd)
    state.user.photo = res.url
    profilePage()
  } catch(e) { alert('Error: '+e.message) }
}

async function removePhoto() {
  try {
    await API.updateProfile({ photo: '' })
    state.user.photo = null
    profilePage()
  } catch(e) { alert(e.message) }
}

async function saveProfile() {
  try {
    await API.updateProfile({
      displayName: document.getElementById('prof-name').value,
      bio: document.getElementById('prof-bio').value,
      birthYear: parseInt(document.getElementById('prof-year').value) || null,
      gender: document.getElementById('prof-gender').value || null,
      sexualOrientation: document.getElementById('prof-orientation').value || null,
    })

    await API.updateNeuroProfile({
      neurotype: document.getElementById('prof-neuro').value || null,
      subtype: document.getElementById('prof-subtype').value || null,
      diagnosisYear: parseInt(document.getElementById('prof-diagnosis')?.value) || null,
      communicationStyle: {
        direct: document.getElementById('comm-direct').checked,
        patience: document.getElementById('comm-patience').checked,
        visual: document.getElementById('comm-visual').checked,
        writing: document.getElementById('comm-writing').checked,
      }
    })

    await API.updateLocation({
      community: document.getElementById('prof-community').value || null,
      province: document.getElementById('prof-province').value || null,
      city: document.getElementById('prof-city').value || null,
      neighborhood: document.getElementById('prof-neighborhood').value || null,
      showExact: document.getElementById('prof-show-exact').checked,
      radiusKm: parseInt(document.getElementById('prof-radius').value) || 50,
    })

    const checkedInterests = [...document.querySelectorAll('.btn-toggle input[type="checkbox"]:checked')]
      .filter(cb => cb.closest('.btn-toggle') && !cb.closest('.btn-toggle').hasAttribute('data-style'))
      .map(cb => cb.value)
    await API.updateInterests(checkedInterests)

    const checkedCuriosities = [...document.querySelectorAll('.btn-toggle[data-style="warning"] input[type="checkbox"]:checked')].map(cb => cb.value)
    await API.updateCuriosities(checkedCuriosities)

    state.user = await API.getMe()
    alert('✅ Perfil guardado correctamente')
  } catch(e) { alert('Error: '+e.message) }
}

// ============ CONNECTIONS ============
async function connectionsPage() {
  try {
    const data = await API.getConnections()
    state.connections = data.connections || []; state.pendingConnections = data.pending || []
  } catch(e) { console.error(e) }

  function renderConnection(c, isPending) {
    const photo = c.photo ? `<img src="${c.photo}" class="rounded-circle me-2" style="width:42px;height:42px;object-fit:cover">` :
      `<div class="rounded-circle me-2 d-inline-flex align-items-center justify-content-center fw-bold text-white" style="width:42px;height:42px;background:#6C63FF">${(c.display_name||c.username)[0].toUpperCase()}</div>`
    return `<div class="d-flex align-items-center p-2 border rounded mb-1 ${isPending?'border-warning':''}">
      ${photo}
      <div class="flex-grow-1 ms-1"><strong>${c.display_name||c.username}</strong><br><small class="text-muted">${c.neurotype||''} ${c.city?'· '+c.city:''}</small></div>
      ${isPending ? `<div><button class="btn btn-success btn-sm me-1" onclick="respondConnection('${c.id}','accepted')">✅</button><button class="btn btn-danger btn-sm" onclick="respondConnection('${c.id}','rejected')">❌</button></div>` :
      `<button class="btn btn-outline-primary btn-sm" onclick="openChatWith('${c.user_id}')">💬 Chat</button>`}
    </div>`
  }

  render(`
    ${navBar()}
    <div class="container py-4" style="max-width:640px">
      <h4 class="fw-bold mb-3" style="color:#6C63FF">🤝 Conexiones</h4>
      ${state.pendingConnections.length ? `<div class="card border-warning mb-3"><div class="card-body"><h6 class="fw-bold text-warning">Solicitudes pendientes (${state.pendingConnections.length})</h6>${state.pendingConnections.map(c=>renderConnection(c,true)).join('')}</div></div>` : ''}
      <div class="card shadow-sm border-0"><div class="card-body"><h6 class="fw-bold">Tus conexiones (${state.connections.length})</h6>${state.connections.length ? state.connections.map(c=>renderConnection(c,false)).join('') : '<p class="text-muted small my-3 text-center">Aún no tienes conexiones. ¡Explora el mapa!</p>'}</div></div>
    </div>
  `)
}

async function respondConnection(id, action) { try { await API.respondConnection(id, action); connectionsPage() } catch(e) { alert(e.message) } }
function openChatWith(userId) { state.chatUser = userId; state.page='chat'; chatPage() }

// ============ CHAT ============
async function chatPage() {
  try { state.conversations = await API.getConversations() } catch(e) { console.error(e) }

  render(`
    ${navBar()}
    <div class="container-fluid p-0 d-flex" style="height:calc(100vh - 56px)">
      <div class="col-4 border-end bg-white d-flex flex-column">
        <div class="p-2 border-bottom fw-bold" style="color:#6C63FF">💬 Conversaciones</div>
        <div class="overflow-auto flex-grow-1" id="conv-list">
          ${state.conversations.length ? state.conversations.map(c => {
            const photo = c.photo ? `<img src="${c.photo}" class="rounded-circle me-2" style="width:36px;height:36px;object-fit:cover">` :
              `<div class="rounded-circle me-2 d-inline-flex align-items-center justify-content-center fw-bold text-white" style="width:36px;height:36px;background:#6C63FF;font-size:0.8rem">${(c.display_name||c.username)[0].toUpperCase()}</div>`
            return `<div class="d-flex align-items-center p-2 border-bottom ${state.chatUser===c.other_user_id?'bg-light':''}" role="button" onclick="selectChat('${c.other_user_id}')">${photo}<div class="ms-1"><strong class="small">${c.display_name||c.username}</strong><div class="small text-muted text-truncate" style="max-width:180px">${c.last_message||'Sin mensajes'}</div></div></div>`
          }).join('') : '<p class="text-muted small text-center mt-4">Conéctate para chatear</p>'}
        </div>
      </div>
      <div class="col-8 d-flex flex-column">
        ${state.chatUser ? `
          <div class="flex-grow-1 overflow-auto p-3" id="chat-messages"></div>
          <div class="border-top p-2 bg-white">
            <div class="input-group">
              <textarea id="chat-input" class="form-control" rows="1" placeholder="Escribe un mensaje..." style="resize:none" onkeydown="if(event.key=='Enter'&&!event.shiftKey){event.preventDefault();sendChatMessage()}"></textarea>
              <button class="btn btn-outline-warning" onclick="openDrawing('${state.chatUser}')" title="Enviar dibujo">🎨</button>
              <button class="btn" style="background:#6C63FF;color:#fff" onclick="sendChatMessage()">Enviar</button>
            </div>
          </div>` : `<div class="flex-grow-1 d-flex align-items-center justify-content-center text-muted"><p>Selecciona una conversación</p></div>`}
      </div>
    </div>
  `)
  if (state.chatUser) loadMessages(state.chatUser)
}

async function selectChat(userId) { state.chatUser = userId; chatPage() }
async function loadMessages(userId) {
  try {
    const messages = await API.getMessages(userId)
    const container = document.getElementById('chat-messages')
    if (!container) return
    container.innerHTML = messages.map(m => {
      const isMine = m.sender_id === state.user.id; const time = new Date(m.created_at+'Z').toLocaleTimeString('es-ES', {hour:'2-digit',minute:'2-digit'})
      return `<div class="d-flex ${isMine?'justify-content-end':'justify-content-start'} mb-2">
        <div class="${isMine?'bg-primary text-white':'bg-light'} rounded-3 p-2" style="max-width:70%">
          ${m.message_type==='drawing'&&m.drawing ? `<img src="${m.drawing}" class="img-fluid rounded" style="max-width:200px">` : ''}
          ${m.content ? `<div class="small">${m.content}</div>` : ''}
          <div class="small ${isMine?'text-white-50':'text-muted'}" style="font-size:0.65rem;text-align:right">${time}</div>
        </div>
      </div>`
    }).join('')
    container.scrollTop = container.scrollHeight
  } catch(e) { console.error(e) }
}

async function sendChatMessage() {
  const input = document.getElementById('chat-input'); const text = input.value.trim()
  if (!text||!state.chatUser) return
  try { await API.sendMessage(state.chatUser, text); input.value=''; loadMessages(state.chatUser) } catch(e) { alert(e.message) }
}

// Init
router()
