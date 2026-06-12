const API = {
  base: '',
  token: localStorage.getItem('token'),

  async request(method, path, body, isFormData = false) {
    const opts = { method }
    if (this.token) opts.headers = { 'Authorization': `Bearer ${this.token}` }
    if (body && !isFormData) {
      opts.headers = { ...opts.headers, 'Content-Type': 'application/json' }
      opts.body = JSON.stringify(body)
    } else if (body && isFormData) {
      opts.body = body
    }

    const res = await fetch(this.base + path, opts)
    const data = await res.json()
    if (!res.ok) throw new Error(data.error || 'Error del servidor')
    return data
  },

  login(email, password) {
    return this.request('POST', '/api/auth/login', { email, password })
  },

  register(data) {
    return this.request('POST', '/api/auth/register', data)
  },

  getMe() {
    return this.request('GET', '/api/auth/me')
  },

  updateProfile(data) {
    return this.request('PUT', '/api/profile', data)
  },

  updateNeuroProfile(data) {
    return this.request('PUT', '/api/profile/neuroprofile', data)
  },

  updateLocation(data) {
    return this.request('PUT', '/api/profile/location', data)
  },

  updateInterests(interests) {
    return this.request('PUT', '/api/profile/interests', { interests })
  },

  uploadPhoto(formData) {
    return this.request('POST', '/api/profile/photo', formData, true)
  },

  updateCuriosities(curiosities) {
    return this.request('PUT', '/api/profile/curiosities', { curiosities })
  },

  getInterests() {
    return this.request('GET', '/api/explore/interests')
  },

  getCuriosities() {
    return this.request('GET', '/api/explore/curiosities')
  },

  exploreNearby(params) {
    const q = new URLSearchParams(params).toString()
    return this.request('GET', `/api/explore/nearby?${q}`)
  },

  getUser(id) {
    return this.request('GET', `/api/explore/user/${id}`)
  },

  getConversations() {
    return this.request('GET', '/api/messages/conversations')
  },

  getMessages(userId) {
    return this.request('GET', `/api/messages/${userId}`)
  },

  sendMessage(receiverId, content) {
    return this.request('POST', '/api/messages', { receiverId, content })
  },

  sendDrawing(receiverId, drawing) {
    return this.request('POST', '/api/messages/drawing', { receiverId, drawing })
  },

  getConnections() {
    return this.request('GET', '/api/connections')
  },

  requestConnection(userId) {
    return this.request('POST', `/api/connections/request/${userId}`)
  },

  respondConnection(connectionId, action) {
    return this.request('PUT', `/api/connections/respond/${connectionId}`, { action })
  }
}
