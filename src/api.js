const API_BASE = 'http://localhost:3001'

async function fetchJson(path) {
  const res = await fetch(`${API_BASE}${path}`)
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} — ${path}`)
  return res.json()
}

// json-server returns arrays for filtered queries; unwrap when we expect one.
function firstOrNull(arr) {
  return Array.isArray(arr) && arr.length > 0 ? arr[0] : null
}

export function getBusinesses() {
  return fetchJson('/businesses')
}

export async function getAssessmentByBusinessId(businessId) {
  const rows = await fetchJson(`/assessments?businessId=${businessId}`)
  return firstOrNull(rows)
}

export async function getCreditReport(assessmentId) {
  const rows = await fetchJson(`/creditReports?assessmentId=${assessmentId}`)
  return firstOrNull(rows)
}

export async function getBankStatement(assessmentId) {
  const rows = await fetchJson(`/bankStatements?assessmentId=${assessmentId}`)
  return firstOrNull(rows)
}

export function getScoreItems(assessmentId) {
  return fetchJson(`/scoreItems?assessmentId=${assessmentId}`)
}
