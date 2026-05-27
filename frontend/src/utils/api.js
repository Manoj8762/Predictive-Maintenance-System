const BASE = '/api'

async function get(path) {
  const res = await fetch(`${BASE}${path}`)
  if (!res.ok) throw new Error(`API ${path} → ${res.status}`)
  return res.json()
}

async function post(path, body) {
  const res = await fetch(`${BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  if (!res.ok) throw new Error(`API ${path} → ${res.status}`)
  return res.json()
}

export const api = {
  fleet:          ()         => get('/fleet'),
  fleetSummary:   ()         => get('/fleet/summary'),
  fleetHistory:   ()         => get('/fleet/history/fleet-health'),
  unit:           (id)       => get(`/fleet/${id}`),
  sensors:        (id)       => get(`/sensors/${id}`),
  sensorHistory:  (id, key)  => get(`/sensors/${id}/history/${key}`),
  predict:        (body)     => post('/predict', body),
  failureCurve:   (cycles)   => get(`/predict/curve/${cycles}`),
  modelMetrics:   ()         => get('/models/metrics'),
  featureImport:  ()         => get('/models/feature-importance'),
  alerts:         ()         => get('/alerts'),
}
