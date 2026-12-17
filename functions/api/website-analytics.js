// Collection fails closed when its server-side credentials or rate-limit secret are absent.
export async function onRequestPost({ request, env }) {
  const reply = (status) => new Response(null, { status, headers: { 'Cache-Control': 'no-store' } })
  try {
    const origin = request.headers.get('Origin')
    if (!origin || origin !== new URL(request.url).origin) return reply(403)
    if (!request.headers.get('content-type')?.toLowerCase().startsWith('application/json')) return reply(415)
    if (Number(request.headers.get('content-length') || 0) > 2048) return reply(413)
    if (!env.ANALYTICS_RATE_LIMIT_SECRET || !env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) return reply(503)
    const ip = request.headers.get('CF-Connecting-IP')
    if (!ip) return reply(403)
    const encoder = new TextEncoder()
    const key = await crypto.subtle.importKey('raw', encoder.encode(env.ANALYTICS_RATE_LIMIT_SECRET), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
    const digest = await crypto.subtle.sign('HMAC', key, encoder.encode(`${new Date().toISOString().slice(0, 10)}:${ip}`))
    const rateKey = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('')
    const agent = request.headers.get('User-Agent') || ''
    if (!agent || /bot|spider|crawler|headless|lighthouse|preview|slurp|curl|wget/i.test(agent)) return reply(204)
    const raw = await request.text()
    if (raw.length > 2048) return reply(413)
    const input = JSON.parse(raw)
    const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
    // Only paths, never query strings, fragments, or arbitrary user-supplied data.
    if (!uuid.test(input.event_id) || !uuid.test(input.visitor_id) || typeof input.page_path !== 'string' || !/^\/(?:[a-z0-9-]+(?:\/[a-z0-9-]+)*)?\/?$/i.test(input.page_path) || input.page_path.length > 200) return reply(400)
    const country = request.cf?.country
    const countryCode = typeof country === 'string' && /^[A-Z]{2}$/.test(country) && !['XX', 'T1'].includes(country) ? country : null
    const response = await fetch(`${env.SUPABASE_URL.replace(/\/$/, '')}/rest/v1/rpc/record_website_analytics_event`, {
      method: 'POST', headers: { apikey: env.SUPABASE_SERVICE_ROLE_KEY, Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
      body: JSON.stringify({ p_event_id: input.event_id, p_visitor_id: input.visitor_id, p_page_path: input.page_path.replace(/\/$/, '') || '/', p_country_code: countryCode, p_rate_key: rateKey }),
    })
    return reply(response.ok ? 204 : 502)
  } catch { return reply(400) }
}
