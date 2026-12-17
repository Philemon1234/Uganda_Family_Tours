import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { getAnalyticsVisitorId } from '../services/tourAnalyticsService'

const consentKey = 'uft_website_analytics_consent'
let lastNavigation = ''
function storedConsent() { try { return localStorage.getItem(consentKey) } catch { return 'declined' } }
export function WebsiteAnalyticsTracker() {
  const location = useLocation()
  const [consent, setConsent] = useState(storedConsent)
  useEffect(() => {
    const reset = () => { try { localStorage.removeItem(consentKey) } catch { /* storage unavailable */ } setConsent(null) }
    window.addEventListener('uft-analytics-preferences', reset)
    return () => window.removeEventListener('uft-analytics-preferences', reset)
  }, [])
  useEffect(() => {
    if (consent !== 'accepted' || import.meta.env.DEV || ['localhost', '127.0.0.1', '::1'].includes(window.location.hostname) || location.pathname.startsWith('/admin')) return
    const navigation = location.pathname
    if (navigation === lastNavigation) return
    lastNavigation = navigation
    try {
      const event = { event_id: crypto.randomUUID(), visitor_id: getAnalyticsVisitorId(), page_path: location.pathname }
      void fetch('/api/website-analytics', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(event), keepalive: true }).catch(() => {})
    } catch { /* Analytics must never affect navigation. */ }
  }, [consent, location.pathname])
  function choose(value: 'accepted' | 'declined') {
    if (value === 'declined') lastNavigation = ''
    try { localStorage.setItem(consentKey, value); setConsent(value) } catch { setConsent('declined') }
  }
  if (consent || import.meta.env.DEV) return null
  return <aside aria-label="Website analytics preference" className="fixed bottom-24 left-3 right-3 z-[100] rounded-xl border border-slate-200 bg-white p-4 text-sm text-[#25424c] shadow-lg lg:bottom-4 lg:left-4 lg:right-auto lg:max-w-md"><p>May we use anonymous analytics to understand website visits and improve your experience?</p><div className="mt-3 flex gap-3"><button type="button" onClick={() => choose('accepted')} className="rounded-full bg-[#FB770D] px-4 py-2 font-bold text-white">Allow analytics</button><button type="button" onClick={() => choose('declined')} className="rounded-full border border-slate-300 px-4 py-2 font-semibold">Decline</button></div></aside>
}
