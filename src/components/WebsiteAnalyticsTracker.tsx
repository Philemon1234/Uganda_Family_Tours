import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'

let lastNavigation = ''
const preferenceKey = 'uft_website_analytics_consent'
function preference() { try { return localStorage.getItem(preferenceKey) === 'accepted' } catch { return false } }
export function WebsiteAnalyticsTracker() {
  const location = useLocation()
  const [enabled, setEnabled] = useState(preference)
  const [showPreferences, setShowPreferences] = useState(false)
  useEffect(() => {
    const open = () => setShowPreferences(true)
    window.addEventListener('uft-analytics-preferences', open)
    return () => window.removeEventListener('uft-analytics-preferences', open)
  }, [])
  useEffect(() => {
    if (!enabled || import.meta.env.DEV || ['localhost', '127.0.0.1', '::1', '[::1]'].includes(window.location.hostname) || location.pathname.startsWith('/admin')) return
    if (location.pathname === lastNavigation) return
    lastNavigation = location.pathname
    try {
      void fetch('/api/website-analytics-aggregate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}', keepalive: true }).catch(() => {})
    } catch { /* Analytics must never affect navigation. */ }
  }, [enabled, location.pathname])
  function choose(value: boolean) {
    try { localStorage.setItem(preferenceKey, value ? 'accepted' : 'declined') } catch { /* The preference is retained for this page only. */ }
    if (!value) lastNavigation = ''
    setEnabled(value); setShowPreferences(false)
  }
  if (!showPreferences) return null
  return <aside aria-label="Website analytics preference" className="fixed bottom-24 left-3 right-3 z-[100] rounded-xl border border-slate-200 bg-white p-4 text-sm text-[#25424c] shadow-lg lg:bottom-4 lg:left-4 lg:right-auto lg:max-w-md"><p>Allow aggregate website analytics? We count page views by hour and approximate country. No visitor ID, page history or raw IP address is stored in analytics. You can change this choice here at any time.</p><div className="mt-3 flex gap-3"><button type="button" onClick={() => choose(true)} className="rounded-full bg-[#FB770D] px-4 py-2 font-bold text-white">Allow</button><button type="button" onClick={() => choose(false)} className="rounded-full border border-slate-300 px-4 py-2 font-semibold">Decline</button></div></aside>
}
