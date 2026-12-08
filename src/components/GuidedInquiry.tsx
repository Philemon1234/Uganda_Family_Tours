import { useEffect, useRef, useState } from 'react'
import { FaXmark } from 'react-icons/fa6'
import { GuidedCalendar } from './GuidedCalendar'
import { getPublishedTourPackages } from '../services/publicTourService'
import type { TourPackage } from '../types/tourPackage'
import { buildInquiryEmail } from '../utils/contactEmailTemplates'
import { languages, useLocale } from '../context/LocaleContext'
import type { CurrencyCode } from '../utils/currency'
import gorillaIcon from '../assets/gorilla icon.png'
import { FiChevronDown, FiChevronLeft, FiChevronRight } from 'react-icons/fi'
import plannerLogo from '../assets/UFT-Logo-PNG.png'
import './guidedInquiry.css'

const experiences = ['Gorilla trekking', 'Chimpanzee tracking', 'Wildlife safari', 'Family safari', 'Boat cruises & waterfalls', 'Culture & community', 'Birdwatching', 'Adventure & nature', 'Relaxation', 'Special occasion']
const destinations = ['Uganda', 'Rwanda', 'Both Uganda & Rwanda', 'Help me decide']
const budgetCurrencies = [...new Set(languages.map(language => language.currency))]
const currencyFlags: Partial<Record<CurrencyCode, string>> = { USD: '🇺🇸', GBP: '🇬🇧', EUR: '🇪🇺', RUB: '🇷🇺', AED: '🇦🇪' }
const currencySymbols: Partial<Record<CurrencyCode, string>> = { USD: '$', GBP: '£', EUR: '€', RUB: '₽', AED: 'AED ' }
const initial = { certainty: '', destinations: [] as string[], experiences: [] as string[], packageId: '', dateMode: 'idea', month: '', duration: '', start: '', end: '', adults: 2, children: 0, ages: [] as string[], budget: '', returning: '', referred: '', referrer: '', firstName: '', lastName: '', email: '', phone: '', contact: [] as string[], notes: '', consent: false }
type Form = typeof initial

function toggle(items: string[], value: string) { return items.includes(value) ? items.filter(item => item !== value) : [...items, value] }
function today() { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` }

export function GuidedInquiry({ onClose }: { onClose: () => void }) {
  const { currency, convertCurrencyIn } = useLocale()
  const [budgetCurrency, setBudgetCurrency] = useState<CurrencyCode>(currency)
  const [currencyMenuOpen, setCurrencyMenuOpen] = useState(false)
  const [form, setForm] = useState<Form>(initial)
  const [step, setStep] = useState(0)
  const [packages, setPackages] = useState<TourPackage[]>([])
  const [status, setStatus] = useState('')
  const [year, setYear] = useState(new Date().getFullYear())
  const [sending, setSending] = useState(false)
  const [success, setSuccess] = useState(false)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const steps = form.certainty === 'Help me decide' ? [0, 2, 3, 4, 5, 6, 7] : [0, 1, 2, 3, 4, 5, 6, 7]
  const index = steps.indexOf(step)
  const update = <K extends keyof Form>(key: K, value: Form[K]) => {
    setForm(current => ({ ...current, [key]: value }))
    setStatus(current => current === 'Please complete your name, a valid email, phone number and contact consent.' ? '' : current)
  }
  useEffect(() => {
    let active = true
    void getPublishedTourPackages().then(data => { if (active) setPackages(data) }).catch(() => { if (active) setPackages([]) })
    const previousFocus = document.activeElement as HTMLElement | null
    const previousOverflow = document.body.style.overflow
    const previousRootOverflow = document.documentElement.style.overflow
    document.body.style.overflow = 'hidden'
    document.documentElement.style.overflow = 'hidden'
    closeRef.current?.focus()
    return () => { active = false; document.body.style.overflow = previousOverflow; document.documentElement.style.overflow = previousRootOverflow; previousFocus?.focus() }
  }, [])
  useEffect(() => { titleRef.current?.focus() }, [step])
  const valid = step === 0 ? !!form.certainty : step === 1 ? form.destinations.length > 0 : step === 3 ? (form.dateMode === 'idea' ? !!form.month && !!form.duration : !!form.start && !!form.end && form.start >= today() && form.end >= form.start) : step === 4 ? form.ages.length === form.children && form.ages.every(Boolean) : step === 5 ? Number(form.budget || 1000) > 0 : step === 6 ? !!form.returning && (form.returning === 'Yes' || (!!form.referred && (form.referred !== 'Yes' || !!form.referrer.trim()))) : true
  const selectedPackage = packages.find(item => item.id === form.packageId)
  const prices = packages.map(item => item.price_from_usd).filter((price): price is number => price !== null && price > 0)
  const budgetMaximum = Math.max(10000, Math.ceil(Math.max(...prices, 10000) / 1000) * 1000)
  const budgetUsd = Number(form.budget || 1000)
  const convertedBudget = Math.round(convertCurrencyIn(budgetUsd, budgetCurrency))
  const formatBudget = (amount: number) => `${currencySymbols[budgetCurrency] ?? `${budgetCurrency} `}${new Intl.NumberFormat('en', { maximumFractionDigits: 0 }).format(Math.round(convertCurrencyIn(amount, budgetCurrency)))}`
  const durations = packages.map(item => item.duration_days).filter(days => days > 0)
  const choice = (label: string, selected: boolean, action: () => void) => <button type="button" key={label} className={`guided-choice ${selected ? 'selected' : ''}`} aria-pressed={selected} onClick={action}>{label}{selected && <span aria-hidden="true">✓</span>}</button>
  const next = () => { if (valid && index < steps.length - 1) { setStep(steps[index + 1]); setStatus('') } }
  const back = () => { if (index > 0) { setStep(steps[index - 1]); setStatus('') } }
  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (step !== 7) return
    if (!form.firstName.trim() || !form.lastName.trim() || !/^\S+@\S+\.\S+$/.test(form.email) || !form.phone.trim() || !form.consent) { setStatus('Please complete your name, a valid email, phone number and contact consent.'); return }
    const message = [
      'Guided trip planning inquiry', `Destination certainty: ${form.certainty}`, `Destinations: ${form.certainty === 'Help me decide' ? 'Help me decide' : form.destinations.join(', ')}`, `Experiences: ${form.experiences.join(', ') || 'Not specified'}`,
      `Package of interest: ${selectedPackage ? `${selectedPackage.title} (${selectedPackage.duration_days} days${selectedPackage.price_from_usd ? `, from $${selectedPackage.price_from_usd.toLocaleString()}` : ''})` : 'Not specified'}`,
      `Travel dates: ${form.dateMode === 'idea' ? `${form.month}; ${form.duration}` : `${form.start} to ${form.end}`}`, `Travellers: ${form.adults} adults, ${form.children} children${form.children ? ` (ages: ${form.ages.join(', ')})` : ''}`,
      `Budget per person: ${budgetCurrency} ${convertedBudget}`, `Travelled with us before: ${form.returning}`, ...(form.returning === 'No' ? [`Referred: ${form.referred}${form.referred === 'Yes' ? `, by ${form.referrer}` : ''}`] : []), `Preferred contact: ${form.contact.join(', ') || 'Not specified'}`, `Additional information: ${form.notes.trim() || 'None'}`,
    ].join('\n')
    setSending(true); setStatus('')
    const controller = new AbortController(); const timeout = window.setTimeout(() => controller.abort(), 20000)
    try {
      const response = await fetch('/api/send-email', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(buildInquiryEmail({ fullName: `${form.firstName.trim()} ${form.lastName.trim()}`, email: form.email.trim(), phone: form.phone.trim(), message, packageId: selectedPackage?.id, guidedTrip: { certainty: form.certainty, destinations: form.certainty === 'Help me decide' ? [] : form.destinations, experiences: form.experiences, packageName: selectedPackage?.title || '', dateMode: form.dateMode, month: form.month, duration: form.duration, start: form.start, end: form.end, adults: form.adults, children: form.children, ages: form.ages, budget: String(convertedBudget), currency: budgetCurrency, returning: form.returning, referred: form.returning === 'No' ? form.referred : '', referrer: form.returning === 'No' && form.referred === 'Yes' ? form.referrer : '', contact: form.contact, notes: form.notes } })), signal: controller.signal })
      const result = await response.json().catch(() => null)
      if (!response.ok || result?.success === false) throw new Error(result?.message || result?.error || 'Unable to send your inquiry. Please try again.')
      setSuccess(true)
    } catch (error) { setStatus(error instanceof DOMException && error.name === 'AbortError' ? 'The request timed out. Please contact us before retrying to avoid a duplicate inquiry.' : error instanceof TypeError || (error instanceof Error && error.message === 'fetch failed') ? 'We could not connect to the inquiry service. Please try again or contact us directly.' : error instanceof Error ? error.message : 'Unable to send your inquiry. Please try again.') }
    finally { window.clearTimeout(timeout); setSending(false) }
  }
  const headings = ['Your Uganda adventure starts here', 'Where would you like to go?', 'What would you like to experience?', 'When would you like to travel?', 'Who will be travelling?', 'What is your budget per person?', 'Have you travelled with us before?', 'Let’s get in touch']
  return <div className="guided-overlay" onMouseDown={event => { if (event.target === event.currentTarget && !sending) onClose() }} onKeyDown={event => {
    if (event.key === 'Escape' && !sending) onClose()
    if (event.key === 'Tab') { const elements = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), a[href]')); if (!elements.length) return; const first = elements[0], last = elements[elements.length - 1]; if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() } else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() } }
  }}>
    <div className="guided-dialog" role="dialog" aria-modal="true" aria-labelledby="guided-title">
      <header className="guided-header"><img className="guided-logo" src={plannerLogo} alt="Uganda Family Tours" /><button ref={closeRef} type="button" aria-label="Close trip planner" onClick={onClose} disabled={sending}><FaXmark /></button></header>
      <div className="guided-scroll"><div className="guided-card">
        {!success && <div className="guided-progress" role="progressbar" aria-label="Trip planning progress" aria-valuemin={1} aria-valuemax={steps.length} aria-valuenow={index + 1}>{steps.map((item, i) => <div key={item} className={i <= index ? 'complete' : ''}>{i === index && <img className="guided-gorilla-icon" src={gorillaIcon} alt="" />}</div>)}</div>}
        {success ? <div className="guided-content guided-success"><h2 id="guided-title" tabIndex={-1}>Thank you for your inquiry</h2><p>Our travel team will be in touch to help plan your journey.</p><button type="button" className="guided-next" onClick={onClose}>Close</button></div> : <form onSubmit={submit} className="guided-form" noValidate>
          <div className="guided-content" key={step}><h2 id="guided-title" tabIndex={-1} ref={titleRef}>{headings[step]}</h2>
            {step === 0 && <><p>Tell us a little about your trip, and our local experts will help bring it to life.</p><h3>Do you know where you want to travel?</h3><div className="guided-choices three">{['Yes, I do!', 'I have an idea, need advice', 'Help me decide'].map(value => choice(value, form.certainty === value, () => update('certainty', value)))}</div></>}
            {step === 1 && <><p>Choose the destinations you have in mind.</p><div className="guided-choices">{destinations.map(value => choice(value, form.destinations.includes(value), () => update('destinations', toggle(form.destinations, value))))}</div></>}
            {step === 2 && <><p>Choose one or a few.</p><div className="guided-choices">{experiences.map(value => choice(value, form.experiences.includes(value), () => update('experiences', toggle(form.experiences, value))))}</div></>}
            {step === 3 && <><div className="guided-tabs">{['idea', 'exact'].map(mode => <button type="button" key={mode} className={form.dateMode === mode ? 'active' : ''} aria-pressed={form.dateMode === mode} onClick={() => update('dateMode', mode)}>{mode === 'idea' ? 'I have an idea' : 'I have exact dates'}</button>)}</div>{form.dateMode === 'idea' ? <div className="guided-date-idea"><div className="guided-year"><button type="button" aria-label="Previous year" disabled={year <= new Date().getFullYear()} onClick={() => setYear(year - 1)}><FiChevronLeft aria-hidden="true" /></button><strong>{year}</strong><button type="button" aria-label="Next year" onClick={() => setYear(year + 1)}><FiChevronRight aria-hidden="true" /></button></div><div className="guided-months">{Array.from({ length: 12 }, (_, i) => { const value = `${year}-${String(i + 1).padStart(2, '0')}`; return <button type="button" key={value} disabled={value < today().slice(0, 7)} className={form.month === value ? 'selected' : ''} aria-pressed={form.month === value} onClick={() => update('month', value)}>{new Date(year, i, 1).toLocaleString('en', { month: 'short' })}</button> })}<button type="button" className={form.month === 'Any month' ? 'selected' : ''} aria-pressed={form.month === 'Any month'} onClick={() => update('month', 'Any month')}>Any month</button></div><label className="guided-duration">How long would you like to travel? <select value={form.duration} onChange={e => update('duration', e.target.value)}><option value="">Select days</option>{['1-3 days', '4-7 days', '8-10 days', '11-14 days', '15+ days', 'Unsure'].map(v => <option key={v}>{v}</option>)}</select></label>{durations.length > 0 && <small>Published journeys range from {Math.min(...durations)} to {Math.max(...durations)} days.</small>}</div> : <GuidedCalendar start={form.start} end={form.end} onChange={(start, end) => setForm(current => ({ ...current, start, end }))} />}</>}
            {step === 4 && <><p>How many people, including you, are coming? Travellers aged 12 or over count as adults.</p><div className="guided-fields compact"><label>Adults<select value={form.adults} onChange={e => update('adults', Number(e.target.value))}>{Array.from({ length: 20 }, (_, i) => <option key={i + 1} value={i + 1}>{i + 1}</option>)}</select></label><label>Children under 12<select value={form.children} onChange={e => { const count = Number(e.target.value); setForm(current => ({ ...current, children: count, ages: Array.from({ length: count }, (_, i) => current.ages[i] || '') })) }}>{Array.from({ length: 10 }, (_, i) => <option key={i} value={i}>{i}</option>)}</select></label>{form.ages.map((age, i) => <label key={i}>Child {i + 1} age<select value={age} onChange={e => update('ages', form.ages.map((a, n) => n === i ? e.target.value : a))}><option value="">Select age</option>{Array.from({ length: 12 }, (_, n) => <option key={n} value={String(n)}>{n === 0 ? 'Under 1' : n}</option>)}</select></label>)}</div></>}
            {step === 5 && <><p className="guided-budget-description">Your budget is <strong>per person</strong> for the trip, excluding international flights.</p><div className="guided-slider"><div className="guided-currency-picker" onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setCurrencyMenuOpen(false) }} onKeyDown={event => { if (event.key === 'Escape' && currencyMenuOpen) { event.stopPropagation(); setCurrencyMenuOpen(false); event.currentTarget.querySelector<HTMLButtonElement>('.guided-currency-trigger')?.focus() } }}><button type="button" className="guided-currency-trigger" aria-label={`Budget currency: ${budgetCurrency}`} aria-expanded={currencyMenuOpen} aria-controls="guided-currency-options" onClick={() => setCurrencyMenuOpen(open => !open)}><span className="guided-currency-flag" aria-hidden="true">{currencyFlags[budgetCurrency]}</span><span className="guided-currency-code">{budgetCurrency}</span><FiChevronDown aria-hidden="true" /></button>{currencyMenuOpen && <div id="guided-currency-options" className="guided-currency-options" role="group" aria-label="Choose budget currency">{budgetCurrencies.map(code => <button type="button" key={code} className={code === budgetCurrency ? 'selected' : ''} aria-pressed={code === budgetCurrency} onClick={event => { setBudgetCurrency(code); setCurrencyMenuOpen(false); event.currentTarget.closest('.guided-currency-picker')?.querySelector<HTMLButtonElement>('.guided-currency-trigger')?.focus() }}><span aria-hidden="true">{currencyFlags[code]}</span><span>{code}</span>{code === budgetCurrency && <span aria-hidden="true">✓</span>}</button>)}</div>}</div><output className="guided-budget-value" htmlFor="guided-budget-range">{formatBudget(budgetUsd)}</output><div className="guided-range-wrap"><input id="guided-budget-range" type="range" min="100" max={budgetMaximum} step="100" value={budgetUsd} aria-label="Budget per person" aria-valuetext={`${budgetCurrency} ${convertedBudget}`} onChange={e => update('budget', e.target.value)} /></div><div className="guided-range-labels"><div><span>{formatBudget(100)}</span><small>per person</small></div><div><span>{formatBudget(budgetMaximum)}</span><small>per person</small></div></div></div></>}
            {step === 6 && <><div className="guided-choices two">{['Yes', 'No'].map(v => choice(v, form.returning === v, () => update('returning', v)))}</div>{form.returning === 'No' && <><h3>Were you referred by a previous guest?</h3><div className="guided-choices two">{['Yes', 'No'].map(v => choice(v, form.referred === v, () => update('referred', v)))}</div>{form.referred === 'Yes' && <label className="guided-label guided-package">Who referred you?<input value={form.referrer} maxLength={150} onChange={e => update('referrer', e.target.value)} /></label>}</>}</>}
            {step === 7 && <><p>Share your details and our travel team will get in touch.</p><div className="guided-contact"><div className="guided-fields"><label>First name *<input autoComplete="given-name" value={form.firstName} maxLength={100} onChange={e => update('firstName', e.target.value)} /></label><label>Last name *<input autoComplete="family-name" value={form.lastName} maxLength={100} onChange={e => update('lastName', e.target.value)} /></label><label>Email address *<input type="email" autoComplete="email" value={form.email} maxLength={254} onChange={e => update('email', e.target.value)} /></label><label>Phone number *<input type="tel" autoComplete="tel" placeholder="Include country code" value={form.phone} maxLength={40} onChange={e => update('phone', e.target.value)} /></label><div className="guided-full"><p>How can we reach you? <span>(optional)</span></p><div className="guided-choices two">{['Email', 'Phone call', 'WhatsApp', 'Video call'].map(v => choice(v, form.contact.includes(v), () => update('contact', toggle(form.contact, v))))}</div></div></div><div className="guided-fields"><label className="guided-full">Anything else you would like to add? (optional)<textarea rows={6} maxLength={1000} value={form.notes} onChange={e => update('notes', e.target.value)} /></label><label className="guided-check guided-full"><input type="checkbox" checked={form.consent} onChange={e => update('consent', e.target.checked)} /> I agree to be contacted by Uganda Family Tours about this inquiry. *</label></div></div></>}
          </div>{status && <p className="guided-error" role="alert">{status}</p>}<div className="guided-actions">{index > 0 ? <button type="button" className="guided-back" onClick={back}>‹ Back</button> : <span />}{step === 7 ? <button type="submit" className="guided-next" disabled={sending}>{sending ? 'Sending…' : 'Send inquiry'} ›</button> : <button type="button" className="guided-next" disabled={!valid} onClick={next}>Next ›</button>}</div>
        </form>}
      </div><p className="guided-help">Need help? <a href="mailto:safaris@ugandafamilytours.com">safaris@ugandafamilytours.com</a> · <a href="tel:+256703543027">+256 703 543027</a></p></div>
    </div>
  </div>
}
