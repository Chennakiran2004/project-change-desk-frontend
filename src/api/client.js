// Local development: call /api on this origin; the Vite dev server forwards it to
// Django on port 8000 (see vite.config.js). A built app calls VITE_API_URL directly.
const BASE_URL = import.meta.env.DEV ? '' : import.meta.env.VITE_API_URL || 'http://localhost:8000'

export class ApiError extends Error {
  constructor(status, message, data) {
    super(message)
    this.status = status
    this.data = data
  }
}

let onUnauthorized = null
export function setUnauthorizedHandler(fn) {
  onUnauthorized = fn
}

function getToken() {
  try {
    return JSON.parse(localStorage.getItem('auth'))?.token || null
  } catch {
    return null
  }
}

// DRF errors come as {detail: "..."} or {field: ["msg", ...]}
function extractMessage(data, status) {
  if (!data) return `Request failed (${status})`
  if (typeof data === 'string') return data
  if (data.detail) return data.detail
  if (data.error) return data.error
  if (data.non_field_errors) return [].concat(data.non_field_errors).join(' ')
  const parts = []
  for (const [field, msgs] of Object.entries(data)) {
    parts.push(`${field}: ${[].concat(msgs).join(' ')}`)
  }
  return parts.length ? parts.join('; ') : `Request failed (${status})`
}

export async function request(path, { method = 'GET', body, auth = true } = {}) {
  const headers = {}
  const token = auth ? getToken() : null
  if (token) headers['Authorization'] = `Token ${token}`

  let payload = body
  if (body && !(body instanceof FormData)) {
    headers['Content-Type'] = 'application/json'
    payload = JSON.stringify(body)
  }

  let res
  try {
    res = await fetch(`${BASE_URL}${path}`, { method, headers, body: payload })
  } catch {
    throw new ApiError(0, 'Could not reach the server. Check your connection and try again.')
  }

  let data = null
  const text = await res.text()
  if (text) {
    try {
      data = JSON.parse(text)
    } catch {
      data = text
    }
  }

  if (res.status === 401 && auth) {
    if (onUnauthorized) onUnauthorized()
    throw new ApiError(401, 'Your session has expired. Please log in again.', data)
  }
  if (!res.ok) {
    throw new ApiError(res.status, extractMessage(data, res.status), data)
  }
  return data
}
