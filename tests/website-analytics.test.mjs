import assert from 'node:assert/strict'
import { webcrypto } from 'node:crypto'
import { onRequestPost } from '../functions/api/website-analytics.js'
if (!globalThis.crypto) globalThis.crypto = webcrypto
const env = { SUPABASE_URL: 'https://database.example', SUPABASE_SERVICE_ROLE_KEY: 'server-secret', ANALYTICS_RATE_LIMIT_SECRET: 'long-test-secret' }
const event = { event_id: 'e1c7124e-9b90-4d1a-8a62-9d95d55ac111', visitor_id: 'e1c7124e-9b90-4d1a-8a62-9d95d55ac222', page_path: '/tours/test-tour', country_code: 'FR' }
let payload
const originalFetch = globalThis.fetch
globalThis.fetch = async (_url, options) => { payload = JSON.parse(options.body); return new Response(null, { status: 204 }) }
const request = (input = event, country = 'UG', origin = 'https://example.com') => {
  const req = new Request('https://example.com/api/website-analytics', { method: 'POST', headers: { Origin: origin, 'Content-Type': 'application/json', 'CF-Connecting-IP': '203.0.113.1', 'User-Agent': 'Mozilla/5.0' }, body: JSON.stringify(input) })
  Object.defineProperty(req, 'cf', { value: { country } })
  return req
}
assert.equal((await onRequestPost({ request: request(), env })).status, 204)
assert.equal(payload.p_country_code, 'UG')
assert.equal(payload.p_page_path, '/tours/test-tour')
assert.match(payload.p_rate_key, /^[0-9a-f]{64}$/)
assert.equal(JSON.stringify(payload).includes('203.0.113.1'), false)
assert.equal((await onRequestPost({ request: request(event, null), env })).status, 204)
assert.equal(payload.p_country_code, null)
assert.equal((await onRequestPost({ request: request({ ...event, page_path: '/tours?email=private' }), env })).status, 400)
assert.equal((await onRequestPost({ request: request(event, 'US', 'https://evil.example'), env })).status, 403)
assert.equal((await onRequestPost({ request: request(), env: {} })).status, 503)
globalThis.fetch = originalFetch
console.log('Website analytics collection checks passed.')
