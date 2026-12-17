import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'
import React, { act } from 'react'
import { JSDOM } from 'jsdom'
import ts from 'typescript'
const dom = new JSDOM('<!doctype html><html><body></body></html>', { url: 'https://site.example/', pretendToBeVisual: true })
globalThis.window = dom.window; globalThis.document = dom.window.document; globalThis.localStorage = dom.window.localStorage; globalThis.IS_REACT_ACT_ENVIRONMENT = true
const require = createRequire(import.meta.url)
const { createRoot } = await import('react-dom/client')
const { createMemoryRouter, RouterProvider } = await import('react-router-dom')
let code = ts.transpileModule(await readFile(new URL('../src/components/WebsiteAnalyticsTracker.tsx', import.meta.url), 'utf8'), { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, jsx: ts.JsxEmit.ReactJSX } }).outputText
code = code.replaceAll('import.meta.env.DEV', 'false')
for (const specifier of ['react', 'react/jsx-runtime', 'react-router-dom']) { const url = JSON.stringify(pathToFileURL(require.resolve(specifier)).href); code = code.replaceAll(`"${specifier}"`, url).replaceAll(`'${specifier}'`, url) }
const { WebsiteAnalyticsTracker } = await import(`data:text/javascript;base64,${Buffer.from(code).toString('base64')}`)
const requests = []
globalThis.fetch = async (url, options) => { requests.push({ url, body: options.body }); return new Response(null, { status: 204 }) }
const router = createMemoryRouter([{ path: '*', element: React.createElement(WebsiteAnalyticsTracker) }], { initialEntries: ['/'] })
const element = document.createElement('div'); document.body.append(element); const root = createRoot(element)
await act(async () => root.render(React.createElement(React.StrictMode, null, React.createElement(RouterProvider, { router }))))
assert.equal(requests.length, 0, 'No automatic collection without affirmative preference')
assert.equal(element.querySelector('aside'), null, 'No automatic pop-up')
await act(async () => window.dispatchEvent(new window.Event('uft-analytics-preferences')))
await act(async () => [...element.querySelectorAll('button')].find(button => button.textContent === 'Allow').click())
assert.equal(requests.length, 1)
await act(async () => router.navigate('/about'))
await act(async () => router.navigate('/tours'))
assert.equal(requests.length, 3, 'One view per route, including Strict Mode')
assert.ok(requests.every(r => r.url === '/api/website-analytics-aggregate' && r.body === '{}'))
assert.deepEqual(Object.keys(localStorage), ['uft_website_analytics_consent'])
await act(async () => window.dispatchEvent(new window.Event('uft-analytics-preferences')))
await act(async () => [...element.querySelectorAll('button')].find(button => button.textContent === 'Decline').click())
await act(async () => router.navigate('/about/our-story'))
assert.equal(requests.length, 3, 'Opt-out prevents subsequent collection')
await act(async () => root.unmount()); dom.window.close()
console.log('Aggregate tracker navigation and preference checks passed.')
