let state = { user: null, page: 'login', map: null, markers: [], chatUser: null, interestsList: [], connections: [], pendingConnections: [], conversations: [] }

function $(id) { return document.getElementById(id) }
function render(html) { document.getElementById('app').innerHTML = html }
function go(page) { state.page = page; router() }

const neurotypes = [
  { id: 'autism', label: 'Espectro Autista (TEA/Asperger)', color: '#6C63FF' },
  { id: 'adhd', label: 'TDAH (Déficit de Atención e Hiperactividad)', color: '#FF6B6B' },
  { id: 'dyslexia', label: 'Dislexia', color: '#4ECDC4' },
  { id: 'dyspraxia', label: 'Dispraxia', color: '#FFE66D' },
  { id: 'dyscalculia', label: 'Discalculia', color: '#A8E6CF' },
  { id: 'tourette', label: 'Tourette / Tics', color: '#FF8A5C' },
  { id: 'sensitive', label: ' Alta Sensibilidad (PAS)', color: '#DDA0DD' },
  { id: 'other', label: 'Otra / Prefiero no decirlo', color: '#95B8D1' },
]

const communities = [
  'Andalucía', 'Aragón', 'Asturias', 'Islas Baleares', 'Canarias', 'Cantabria',
  'Castilla-La Mancha', 'Castilla y León', 'Cataluña', 'Comunidad Valenciana',
  'Extremadura', 'Galicia', 'La Rioja', 'Madrid', 'Murcia', 'Navarra', 'País Vasco',
  'Ceuta', 'Melilla'
]

// ROUTER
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

// NAV
function navBar() {
  return `
    <nav class="nav">
      <div class="nav-brand" onclick="go('explore')">
        <span class="logo">🧠</span> NeuroConnect
      </div>
      <div class="nav-links">
        <button class="nav-link ${state.page === 'explore' ? 'active' : ''}" onclick="go('explore')">Mapa</button>
        <button class="nav-link ${state.page === 'connections' ? 'active' : ''}" onclick="go('connections')">Conexiones</button>
        <button class="nav-link ${state.page === 'chat' ? 'active' : ''}" onclick="go('chat')">Mensajes</button>
        <button class="nav-link ${state.page === 'profile' ? 'active' : ''}" onclick="go('profile')">Perfil</button>
        <button class="btn-logout" onclick="logout()">Salir</button>
      </div>
    </nav>
  `
}

// LOGIN
function loginPage() {
  render(`
    <div class="auth-container">
      <div class="auth-card">
        <div class="auth-logo">🧠</div>
        <h1>NeuroConnect</h1>
        <p class="subtitle">Conecta con personas neurodivergentes en España</p>

        <div id="auth-form">
          <div class="form-group">
            <label>Email</label>
            <input type="email" id="login-email" placeholder="tu@email.com">
          </div>
          <div class="form-group">
            <label>Contraseña</label>
            <input type="password" id="login-pass" placeholder="••••••••">
          </div>
          <button class="btn btn-primary" onclick="login()">Entrar</button>
          <p class="auth-switch">¿No tienes cuenta? <a href="#" onclick="showRegister()">Regístrate</a></p>
        </div>

        <div id="register-form" class="hidden">
          <div class="form-group">
            <label>Email</label>
            <input type="email" id="reg-email" placeholder="tu@email.com">
          </div>
          <div class="form-group">
            <label>Nombre de usuario</label>
            <input type="text" id="reg-username" placeholder="usuario123">
          </div>
          <div class="form-group">
            <label>Nombre visible</label>
            <input type="text" id="reg-name" placeholder="Tu nombre">
          </div>
          <div class="form-group">
            <label>Contraseña</label>
            <input type="password" id="reg-pass" placeholder="••••••••">
          </div>
          <div class="form-group">
            <label>Año de nacimiento</label>
            <input type="number" id="reg-year" placeholder="1990" min="1900" max="2026">
          </div>
          <div class="form-group">
            <label>Neurodivergencia</label>
            <select id="reg-neuro">
              <option value="">Selecciona...</option>
              ${neurotypes.map(n => `<option value="${n.id}">${n.label}</option>`).join('')}
            </select>
          </div>
          <button class="btn btn-primary" onclick="register()">Crear cuenta</button>
          <p class="auth-switch">¿Ya tienes cuenta? <a href="#" onclick="showLogin()">Entrar</a></p>
        </div>
      </div>
    </div>
  `)
}

function showRegister() {
  document.getElementById('auth-form').classList.add('hidden')
  document.getElementById('register-form').classList.remove('hidden')
}
function showLogin() {
  document.getElementById('auth-form').classList.remove('hidden')
  document.getElementById('register-form').classList.add('hidden')
}

async function login() {
  const email = document.getElementById('login-email').value
  const password = document.getElementById('login-pass').value
  try {
    const data = await API.login(email, password)
    API.token = data.token
    localStorage.setItem('token', data.token)
    state.user = data.user
    go('explore')
  } catch (e) { alert(e.message) }
}

async function register() {
  const data = {
    email: document.getElementById('reg-email').value,
    username: document.getElementById('reg-username').value,
    password: document.getElementById('reg-pass').value,
    displayName: document.getElementById('reg-name').value,
    birthYear: parseInt(document.getElementById('reg-year').value) || null,
    neurotype: document.getElementById('reg-neuro').value || null,
  }
  try {
    const res = await API.register(data)
    API.token = res.token
    localStorage.setItem('token', res.token)
    state.user = res.user
    go('profile')
  } catch (e) { alert(e.message) }
}

function logout() {
  API.token = null
  localStorage.removeItem('token')
  state.user = null
  go('login')
}

// EXPLORE PAGE
async function explorePage() {
  if (!state.interestsList.length) {
    state.interestsList = await API.getInterests()
  }

  render(`
    ${navBar()}
    <div class="explore-container">
      <div class="explore-sidebar">
        <h2>🔍 Explorar</h2>
        <div class="filter-section">
          <h3>Ubicación</h3>
          <select id="filter-community" onchange="applyFilters()">
            <option value="">Toda España</option>
            ${communities.map(c => `<option value="${c}">${c}</option>`).join('')}
          </select>
          <input type="text" id="filter-city" placeholder="Ciudad" onchange="applyFilters()">
          <label class="checkbox-label">
            <input type="checkbox" id="filter-nearby" onchange="toggleNearby()">
            Cerca de mí
          </label>
          <div id="radius-control" class="hidden">
            <label>Radio: <span id="radius-value">50</span> km</label>
            <input type="range" id="filter-radius" min="5" max="200" value="50" oninput="radiusValue.textContent=this.value; applyFilters()">
          </div>
        </div>
        <div class="filter-section">
          <h3>Neurodivergencia</h3>
          <select id="filter-neuro" onchange="applyFilters()">
            <option value="">Todas</option>
            ${neurotypes.map(n => `<option value="${n.id}">${n.label.split('(')[0].trim()}</option>`).join('')}
          </select>
        </div>
        <div class="explore-results" id="explore-results">
          <p>Usa los filtros para encontrar personas ✨</p>
        </div>
      </div>
      <div class="explore-map" id="map"></div>
    </div>
  `)

  initMap()
  applyFilters()
}

let userPosition = null

function toggleNearby() {
  const cb = document.getElementById('filter-nearby')
  document.getElementById('radius-control').classList.toggle('hidden', !cb.checked)
  if (cb.checked && navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(pos => {
      userPosition = { lat: pos.coords.latitude, lng: pos.coords.longitude }
      applyFilters()
    }, () => { cb.checked = false; alert('No se pudo obtener tu ubicación') })
  } else {
    userPosition = null
    applyFilters()
  }
}

let exploreMap = null
let exploreMarkers = []

function initMap() {
  setTimeout(() => {
    exploreMap = L.map('map').setView([40.4168, -3.7038], 6)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap',
      maxZoom: 18,
    }).addTo(exploreMap)
  }, 100)
}

async function applyFilters() {
  const params = {}
  const community = document.getElementById('filter-community')?.value
  const city = document.getElementById('filter-city')?.value
  const neuro = document.getElementById('filter-neuro')?.value

  if (community) params.community = community
  if (city) params.city = city
  if (neuro) params.neurotype = neuro

  if (userPosition) {
    params.lat = userPosition.lat
    params.lng = userPosition.lng
    params.radiusKm = document.getElementById('filter-radius')?.value || 50
  }

  try {
    const data = await API.exploreNearby(params)
    renderResults(data.users)
    renderMarkers(data.users)
  } catch (e) { console.error(e) }
}

function renderResults(users) {
  const container = document.getElementById('explore-results')
  if (!container) return
  if (!users.length) {
    container.innerHTML = '<p class="empty-state">🔍 No se encontraron personas con estos filtros</p>'
    return
  }
  container.innerHTML = users.map(u => {
    const ntype = neurotypes.find(n => n.id === u.neurotype)
    const color = ntype ? ntype.color : '#95B8D1'
    const loc = [u.city, u.province, u.community].filter(Boolean).join(', ')
    return `
      <div class="user-card" onclick="showUserDetail('${u.id}')">
        <div class="user-avatar" style="background:${color}">${(u.display_name || u.username)[0].toUpperCase()}</div>
        <div class="user-info">
          <strong>${u.display_name || u.username}</strong>
          <span class="neuro-badge" style="background:${color}20;color:${color}">${ntype ? ntype.label.split('(')[0].trim() : u.neurotype}</span>
          <small>📍 ${loc || 'Ubicación no especificada'}</small>
        </div>
      </div>
    `
  }).join('')
}

function renderMarkers(users) {
  if (!exploreMap) return
  exploreMarkers.forEach(m => exploreMap.removeLayer(m))
  exploreMarkers = []

  if (userPosition) {
    L.circleMarker([userPosition.lat, userPosition.lng], {
      radius: 8, color: '#6C63FF', fillColor: '#6C63FF', fillOpacity: 0.5
    }).addTo(exploreMap).bindTooltip('Tu ubicación')
  }

  users.forEach(u => {
    if (!u.lat || !u.lng) return
    const ntype = neurotypes.find(n => n.id === u.neurotype)
    const color = ntype ? ntype.color : '#95B8D1'
    const marker = L.circleMarker([u.lat, u.lng], {
      radius: 10, color, fillColor: color, fillOpacity: 0.7
    }).addTo(exploreMap)
    marker.bindTooltip(u.display_name || u.username)
    marker.on('click', () => showUserDetail(u.id))
    exploreMarkers.push(marker)
  })

  if (exploreMarkers.length) {
    const group = L.featureGroup(exploreMarkers)
    exploreMap.fitBounds(group.getBounds().pad(0.1))
  }
}

async function showUserDetail(userId) {
  try {
    const u = await API.getUser(userId)
    const ntype = neurotypes.find(n => n.id === u.neurotype)
    const color = ntype ? ntype.color : '#95B8D1'
    const commStyle = u.communication_style ? JSON.parse(u.communication_style) : {}

    const overlay = document.createElement('div')
    overlay.className = 'user-detail-overlay'
    overlay.innerHTML = `
      <div class="user-detail-card" style="border-top: 4px solid ${color}">
        <button class="btn-icon close-btn" onclick="this.closest('.user-detail-overlay').remove()">✕</button>
        <div class="user-detail-header">
          <div class="user-avatar-large" style="background:${color}">${(u.display_name || u.username)[0].toUpperCase()}</div>
          <h2>${u.display_name || u.username}</h2>
          <span class="neuro-badge" style="background:${color}20;color:${color}">${ntype ? ntype.label : u.neurotype}</span>
        </div>
        ${u.bio ? `<p class="user-bio">${u.bio}</p>` : ''}
        <div class="user-detail-info">
          ${u.city ? `<span>📍 ${[u.city, u.province, u.community].filter(Boolean).join(', ')}</span>` : ''}
          ${u.interests?.length ? `<div class="interests-list">${u.interests.map(i => `<span class="interest-tag">${i.name}</span>`).join('')}</div>` : ''}
        </div>
        ${commStyle.preferredChannel ? `<p class="comm-hint">💬 Prefiere: ${commStyle.preferredChannel}</p>` : ''}
        ${commStyle.importantNote ? `<p class="comm-hint">📌 ${commStyle.importantNote}</p>` : ''}
        <div class="user-detail-actions">
          <button class="btn btn-primary" onclick="sendConnectionRequest('${u.id}'); this.closest('.user-detail-overlay').remove()">Conectar</button>
          <button class="btn btn-secondary" onclick="openChatWith('${u.id}'); this.closest('.user-detail-overlay').remove()">Mensaje</button>
        </div>
      </div>
    `
    document.body.appendChild(overlay)
  } catch (e) { alert(e.message) }
}

async function sendConnectionRequest(userId) {
  try {
    await API.requestConnection(userId)
    alert('✅ Solicitud de conexión enviada')
  } catch (e) { alert(e.message) }
}

// PROFILE PAGE
async function profilePage() {
  const u = state.user
  const interests = state.interestsList

  render(`
    ${navBar()}
    <div class="profile-container">
      <div class="profile-card">
        <h2>✏️ Tu Perfil</h2>

        <div class="form-section">
          <h3>Información básica</h3>
          <div class="form-group">
            <label>Nombre visible</label>
            <input type="text" id="prof-name" value="${u.display_name || ''}">
          </div>
          <div class="form-group">
            <label>Biografía</label>
            <textarea id="prof-bio" rows="3" placeholder="Cuéntanos sobre ti...">${u.bio || ''}</textarea>
          </div>
          <div class="form-group">
            <label>Año de nacimiento</label>
            <input type="number" id="prof-year" value="${u.birth_year || ''}" min="1900" max="2026">
          </div>
        </div>

        <div class="form-section">
          <h3>🧠 Perfil de neurodivergencia</h3>
          <div class="form-group">
            <label>Tipo</label>
            <select id="prof-neuro">
              <option value="">Selecciona...</option>
              ${neurotypes.map(n => `<option value="${n.id}" ${u.neurotype === n.id ? 'selected' : ''}>${n.label}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label>Subtipo o detalles (opcional)</label>
            <input type="text" id="prof-subtype" value="${u.subtype || ''}" placeholder="Ej: TEA nivel 1, TDAH combinado...">
          </div>
          <div class="profile-preferences" id="profile-preferences">
            <h4>Preferencias de comunicación</h4>
            <label class="checkbox-label"><input type="checkbox" id="comm-direct"> Prefiero mensajes directos y claros</label>
            <label class="checkbox-label"><input type="checkbox" id="comm-patience"> Necesito paciencia con los tiempos de respuesta</label>
            <label class="checkbox-label"><input type="checkbox" id="comm-visual"> Prefiero comunicación visual (dibujos, iconos)</label>
            <label class="checkbox-label"><input type="checkbox" id="comm-writing"> Prefiero escribir antes que hablar</label>
          </div>
        </div>

        <div class="form-section">
          <h3>📍 Ubicación</h3>
          <div class="form-group">
            <label>Comunidad Autónoma</label>
            <select id="prof-community">
              <option value="">Selecciona...</option>
              ${communities.map(c => `<option value="${c}" ${u.community === c ? 'selected' : ''}>${c}</option>`).join('')}
            </select>
          </div>
          <div class="form-group"><label>Provincia</label><input type="text" id="prof-province" value="${u.province || ''}"></div>
          <div class="form-group"><label>Ciudad</label><input type="text" id="prof-city" value="${u.city || ''}"></div>
          <div class="form-group"><label>Barrio / Zona</label><input type="text" id="prof-neighborhood" value="${u.neighborhood || ''}"></div>
          <label class="checkbox-label"><input type="checkbox" id="prof-show-exact" ${u.show_exact ? 'checked' : ''}> Mostrar ubicación exacta en el mapa</label>
          <div class="form-group">
            <label>Radio de búsqueda: <span id="prof-radius-display">${u.radius_km || 50}</span> km</label>
            <input type="range" id="prof-radius" min="5" max="200" value="${u.radius_km || 50}" oninput="document.getElementById('prof-radius-display').textContent=this.value">
          </div>
        </div>

        <div class="form-section">
          <h3>🎯 Intereses</h3>
          <div class="interests-grid">
            ${interests.map(i => `
              <label class="interest-check">
                <input type="checkbox" value="${i.id}" ${(u.interests || []).some(ui => ui.id === i.id) ? 'checked' : ''}>
                ${i.name}
              </label>
            `).join('')}
          </div>
        </div>

        <button class="btn btn-primary" onclick="saveProfile()">💾 Guardar perfil</button>
      </div>
    </div>
  `)

  if (u.communication_style) {
    try {
      const cs = typeof u.communication_style === 'string' ? JSON.parse(u.communication_style) : u.communication_style
      if (cs.direct) document.getElementById('comm-direct').checked = true
      if (cs.patience) document.getElementById('comm-patience').checked = true
      if (cs.visual) document.getElementById('comm-visual').checked = true
      if (cs.writing) document.getElementById('comm-writing').checked = true
    } catch (e) {}
  }
}

async function saveProfile() {
  try {
    await API.updateProfile({
      displayName: document.getElementById('prof-name').value,
      bio: document.getElementById('prof-bio').value,
      birthYear: parseInt(document.getElementById('prof-year').value) || null,
    })

    await API.updateNeuroProfile({
      neurotype: document.getElementById('prof-neuro').value || null,
      subtype: document.getElementById('prof-subtype').value || null,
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

    const checkedInterests = [...document.querySelectorAll('.interests-grid input:checked')].map(cb => cb.value)
    await API.updateInterests(checkedInterests)

    state.user = await API.getMe()
    alert('✅ Perfil guardado correctamente')
  } catch (e) { alert('Error: ' + e.message) }
}

// CONNECTIONS PAGE
async function connectionsPage() {
  try {
    const data = await API.getConnections()
    state.connections = data.connections || []
    state.pendingConnections = data.pending || []
  } catch (e) { console.error(e) }

  render(`
    ${navBar()}
    <div class="connections-container">
      <div class="connections-header">
        <h2>🤝 Conexiones</h2>
      </div>

      ${state.pendingConnections.length ? `
        <div class="section">
          <h3>Solicitudes pendientes (${state.pendingConnections.length})</h3>
          <div class="connections-list">
            ${state.pendingConnections.map(c => `
              <div class="connection-card pending">
                <div class="user-avatar">${(c.display_name || c.username)[0].toUpperCase()}</div>
                <div class="connection-info">
                  <strong>${c.display_name || c.username}</strong>
                  <small>${c.neurotype || ''} ${c.city ? '· ' + c.city : ''}</small>
                </div>
                <div class="connection-actions">
                  <button class="btn-small btn-accept" onclick="respondConnection('${c.id}', 'accepted')">✅ Aceptar</button>
                  <button class="btn-small btn-reject" onclick="respondConnection('${c.id}', 'rejected')">❌</button>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      ` : ''}

      <div class="section">
        <h3>Tus conexiones (${state.connections.length})</h3>
        <div class="connections-list">
          ${state.connections.length ? state.connections.map(c => `
            <div class="connection-card">
              <div class="user-avatar">${(c.display_name || c.username)[0].toUpperCase()}</div>
              <div class="connection-info">
                <strong>${c.display_name || c.username}</strong>
                <small>${c.neurotype || ''} ${c.city ? '· ' + c.city : ''}</small>
              </div>
              <div class="connection-actions">
                <button class="btn-small" onclick="openChatWith('${c.user_id}')">💬 Mensaje</button>
              </div>
            </div>
          `).join('') : '<p class="empty-state">Aún no tienes conexiones. ¡Explora el mapa y conecta!</p>'}
        </div>
      </div>
    </div>
  `)
}

async function respondConnection(id, action) {
  try {
    await API.respondConnection(id, action)
    connectionsPage()
  } catch (e) { alert(e.message) }
}

function openChatWith(userId) {
  state.chatUser = userId
  state.page = 'chat'
  chatPage()
}

// CHAT PAGE
async function chatPage() {
  try {
    state.conversations = await API.getConversations()
  } catch (e) { console.error(e) }

  render(`
    ${navBar()}
    <div class="chat-container">
      <div class="chat-sidebar">
        <h3>💬 Conversaciones</h3>
        <div class="conversations-list" id="conv-list">
          ${state.conversations.length ? state.conversations.map(c => `
            <div class="conv-item ${state.chatUser === c.other_user_id ? 'active' : ''}" onclick="selectChat('${c.other_user_id}')">
              <div class="user-avatar small">${(c.display_name || c.username)[0].toUpperCase()}</div>
              <div class="conv-info">
                <strong>${c.display_name || c.username}</strong>
                <p class="conv-preview">${c.last_message ? (c.last_message.substring(0, 30) + '...') : 'Sin mensajes'}</p>
              </div>
            </div>
          `).join('') : '<p class="empty-state">Conéctate con alguien para chatear</p>'}
        </div>
      </div>
      <div class="chat-main" id="chat-main">
        ${state.chatUser ? '<div class="chat-messages" id="chat-messages"></div><div class="chat-input-area"><div class="chat-input-wrapper"><textarea id="chat-input" placeholder="Escribe un mensaje..." rows="1" onkeydown="if(event.key==\'Enter\'&&!event.shiftKey){event.preventDefault();sendChatMessage()}"></textarea><button class="btn-icon" onclick="openDrawing(\'' + state.chatUser + '\')" title="Enviar dibujo">🎨</button><button class="btn btn-primary" onclick="sendChatMessage()">Enviar</button></div></div>' : '<div class="chat-empty"><p>Selecciona una conversación</p></div>'}
      </div>
    </div>
  `)

  if (state.chatUser) {
    loadMessages(state.chatUser)
  }
}

async function selectChat(userId) {
  state.chatUser = userId
  chatPage()
}

async function loadMessages(userId) {
  try {
    const messages = await API.getMessages(userId)
    const container = document.getElementById('chat-messages')
    if (!container) return

    const otherName = state.conversations.find(c => c.other_user_id === userId)
    const displayName = otherName ? (otherName.display_name || otherName.username) : 'Usuario'

    container.innerHTML = messages.map(m => {
      const isMine = m.sender_id === state.user.id
      const time = new Date(m.created_at + 'Z').toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })
      return `
        <div class="message ${isMine ? 'mine' : 'theirs'}">
          ${m.message_type === 'drawing' && m.drawing ? `<img src="${m.drawing}" class="drawing-img" alt="Dibujo">` : ''}
          ${m.content ? `<div class="msg-content">${m.content}</div>` : ''}
          <div class="msg-time">${time}</div>
        </div>
      `
    }).join('')
    container.scrollTop = container.scrollHeight
  } catch (e) { console.error(e) }
}

async function sendChatMessage() {
  const input = document.getElementById('chat-input')
  const text = input.value.trim()
  if (!text || !state.chatUser) return

  try {
    await API.sendMessage(state.chatUser, text)
    input.value = ''
    loadMessages(state.chatUser)
  } catch (e) { alert(e.message) }
}

// INIT
router()
