// The former event-level collector is retired. Historical records remain available in the database.
export function onRequestPost() {
  return new Response(null, { status: 410, headers: { 'Cache-Control': 'no-store' } })
}
