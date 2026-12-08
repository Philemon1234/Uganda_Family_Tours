import { onRequest, onRequestOptions, onRequestPost } from '../../functions/api/send-email.js'

export async function handler(event) {
  const method = event.httpMethod || 'GET'
  const request = new Request('http://localhost/api/send-email', {
    method,
    headers: { 'Content-Type': 'application/json' },
    ...(method === 'POST' ? { body: event.body || '' } : {}),
  })
  const result = method === 'OPTIONS' ? onRequestOptions() : method === 'POST' ? await onRequestPost({ request, env: process.env }) : onRequest()
  return { statusCode: result.status, headers: Object.fromEntries(result.headers), body: await result.text() }
}
