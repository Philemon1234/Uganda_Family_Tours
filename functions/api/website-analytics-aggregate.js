// Aggregate-only ingestion. Automatic collection remains disabled by the client unless a visitor opts in.
export async function onRequestPost({ request, env }) {
  const reply = (status) => new Response(null, { status, headers: { 'Cache-Control': 'no-store' } })
  try {
    if (request.headers.get('Origin') !== new URL(request.url).origin) return reply(403)
    if (!request.headers.get('content-type')?.toLowerCase().startsWith('application/json')) return reply(415)
    if (Number(request.headers.get('content-length') || 0) > 256) return reply(413)
    if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) return reply(503)
    const agent = request.headers.get('User-Agent') || ''
    if (!agent || /bot|spider|crawler|headless|lighthouse|preview|slurp|curl|wget/i.test(agent)) return reply(204)
    const raw = await request.text()
    if (raw.length > 256 || raw !== '{}') return reply(400)
    const country = request.cf?.country
    const code = typeof country === 'string' && /^[A-Z]{2}$/.test(country) && !['XX', 'ZZ'].includes(country) ? country : null
    const result = await fetch(`${env.SUPABASE_URL.replace(/\/$/, '')}/rest/v1/rpc/record_website_aggregate_view`, {
      method: 'POST', headers: { apikey: env.SUPABASE_SERVICE_ROLE_KEY, Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
      body: JSON.stringify({ p_country_code: code }),
    })
    return reply(result.ok ? 204 : 502)
  } catch { return reply(503) }
}
