import { useState } from 'react'

function dateString(date: Date) { return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}` }
export function GuidedCalendar({ start, end, onChange }: { start: string; end: string; onChange: (start: string, end: string) => void }) {
  const now = new Date()
  const [month, setMonth] = useState(() => new Date(now.getFullYear(), now.getMonth(), 1))
  const minimum = dateString(now)
  function select(value: string) { if (!start || end || value < start) onChange(value, ''); else onChange(start, value) }
  return <div className="guided-calendar"><div className="guided-calendar-nav"><button type="button" aria-label="Previous month" disabled={month.getFullYear() === now.getFullYear() && month.getMonth() === now.getMonth()} onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}>‹</button><button type="button" aria-label="Next month" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}>›</button></div><div className="guided-calendar-months">{[0, 1].map(offset => {
    const first = new Date(month.getFullYear(), month.getMonth() + offset, 1)
    const count = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate()
    const spaces = (first.getDay() + 6) % 7
    return <div key={offset}><strong>{first.toLocaleString('en', { month: 'short', year: 'numeric' })}</strong><div className="guided-calendar-grid">{['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map(day => <b key={day}>{day}</b>)}{Array.from({ length: spaces }, (_, i) => <span key={`empty${i}`} />)}{Array.from({ length: count }, (_, i) => { const date = new Date(first.getFullYear(), first.getMonth(), i + 1); const value = dateString(date); return <button type="button" key={value} disabled={value < minimum} aria-label={date.toLocaleDateString('en', { dateStyle: 'full' })} aria-pressed={value === start || value === end} className={`${value === start || value === end ? 'selected' : ''} ${start && end && value > start && value < end ? 'between' : ''}`} onClick={() => select(value)}>{i + 1}</button> })}</div></div>
  })}</div><p aria-live="polite">{start ? `Start: ${start}` : 'Select a start date'} {end ? ` · End: ${end}` : start ? ' · Select an end date' : ''}</p></div>
}
