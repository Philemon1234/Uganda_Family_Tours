import { onRequest, onRequestOptions, onRequestPost } from '../functions/api/send-email.js'

export default async function handler(request, response) {
  const method = request.method || 'GET'
  const webRequest = new Request('http://localhost/api/send-email', {
    method,
    headers: { 'Content-Type': 'application/json' },
    ...(method === 'POST' ? { body: typeof request.body === 'string' ? request.body : JSON.stringify(request.body ?? {}) } : {}),
  })
  const result = method === 'OPTIONS' ? onRequestOptions() : method === 'POST' ? await onRequestPost({ request: webRequest, env: process.env }) : onRequest()
  response.statusCode = result.status
  result.headers.forEach((value, name) => response.setHeader(name, value))
  response.end(await result.text())
}
