import assert from 'node:assert/strict'
import { onRequestPost } from '../functions/api/website-analytics-aggregate.js'
const env = { SUPABASE_URL: 'https://database.example', SUPABASE_SERVICE_ROLE_KEY: 'server-secret' }
let payload, endpoint
const original = globalThis.fetch
globalThis.fetch = async (url, options) => { endpoint = url; payload = JSON.parse(options.body); return new Response(null, { status: 204 }) }
function request(country, origin = 'https://example.com', body = '{}') {
  const req = new Request('https://example.com/api/website-analytics-aggregate', { method: 'POST', headers: { Origin: origin, 'Content-Type': 'application/json', 'User-Agent': 'Mozilla/5.0', 'CF-Connecting-IP': '203.0.113.1' }, body })
  Object.defineProperty(req, 'cf', { value: { country } })
  return req
}
assert.equal((await onRequestPost({ request: request('UG'), env })).status, 204)
assert.match(endpoint, /record_website_aggregate_view$/)
assert.deepEqual(payload, { p_country_code: 'UG' })
assert.equal((await onRequestPost({ request: request(null), env })).status, 204)
assert.deepEqual(payload, { p_country_code: null })
assert.equal((await onRequestPost({ request: request('GB'), env })).status, 204)
assert.equal(payload.p_country_code, 'GB')
assert.equal((await onRequestPost({ request: request('UG', 'https://other.example'), env })).status, 403)
assert.equal((await onRequestPost({ request: request('UG', 'https://example.com', '{"visitor_id":"123"}'), env })).status, 400)
assert.equal((await onRequestPost({ request: request('UG'), env: {} })).status, 503)
globalThis.fetch = original
console.log('Aggregate collection checks passed.')
