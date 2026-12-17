import { useEffect, useRef } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  FaFacebookF,
  FaTimes,
  FaInstagram,
  FaYoutube,
} from 'react-icons/fa'
import logo from '../../assets/UFT-Logo-PNG.png'
import { FiArrowUpRight, FiChevronRight, FiMail, FiMapPin, FiPhone } from 'react-icons/fi'
import type { HomeCustomizationContent } from '../../types/homeCustomization'
import { isSafeHeroLink } from '../../utils/heroSlider'

type MobileSidebarDrawerProps = {
  isOpen: boolean
  onClose: () => void
  navigation: HomeCustomizationContent['nav']
  contact: HomeCustomizationContent['footer']
}

const defaultLabels: Record<string, string> = { home: 'Home', tours: 'Tours', about: 'About Us' }
const labelKeys: Record<string, string> = { home: 'navbar.home', tours: 'navbar.tours', about: 'navbar.about' }

export function MobileSidebarDrawer({ isOpen, onClose, navigation, contact }: MobileSidebarDrawerProps) {
  const { t } = useTranslation()
  const location = useLocation()
  const closeRef = useRef(onClose)
  const drawerRef = useRef<HTMLElement>(null)
  closeRef.current = onClose
  const drawerItems = navigation.links.filter(item => isSafeHeroLink(item.href) && item.id.toLowerCase() !== 'whatsapp' && !/(wa\.me|whatsapp\.com)/i.test(item.href))
  const socialHref = (id: string, fallback: string) => contact.socials.find(link => link.id.toLowerCase() === id || link.label.toLowerCase() === id || link.href.toLowerCase().includes(`${id}.com`))?.href || fallback

  useEffect(() => {
    if (!isOpen) return

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeRef.current()
    }

    const body = document.body
    const previousOverflow = body.style.overflow
    const rootOverflow = document.documentElement.style.overflow
    body.style.overflow = 'hidden'
    document.documentElement.style.overflow = 'hidden'
    let lastTouchY = 0
    const onTouchStart = (event: TouchEvent) => { lastTouchY = event.touches[0]?.clientY ?? 0 }
    const onTouchMove = (event: TouchEvent) => {
      const drawer = drawerRef.current
      const touchY = event.touches[0]?.clientY ?? lastTouchY
      const delta = touchY - lastTouchY
      lastTouchY = touchY
      if (!drawer || !(event.target instanceof Node) || !drawer.contains(event.target)) {
        event.preventDefault()
        return
      }
      const atTop = drawer.scrollTop <= 0
      const atBottom = drawer.scrollTop + drawer.clientHeight >= drawer.scrollHeight - 1
      if ((atTop && delta > 0) || (atBottom && delta < 0)) event.preventDefault()
    }
    window.addEventListener('keydown', onKeyDown)
    document.addEventListener('touchstart', onTouchStart, { passive: true })
    document.addEventListener('touchmove', onTouchMove, { passive: false })

    return () => {
      body.style.overflow = previousOverflow
      document.documentElement.style.overflow = rootOverflow
      window.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('touchstart', onTouchStart)
      document.removeEventListener('touchmove', onTouchMove)
    }
  }, [isOpen])

  const isActive = (href: string) => {
    const path = href.split(/[?#]/)[0]
    if (path === '/') return location.pathname === '/'
    return path.startsWith('/') && (location.pathname === path || location.pathname.startsWith(`${path}/`))
  }

  return (
    <div className={`fixed inset-0 z-[70] lg:hidden ${isOpen ? 'pointer-events-auto' : 'pointer-events-none'}`}>
      <div
        aria-hidden="true"
        className={`absolute inset-0 h-screen w-screen rounded-none bg-black/45 backdrop-blur-[2px] transition-opacity duration-300 ${
          isOpen ? 'opacity-100' : 'opacity-0'
        }`}
        onClick={onClose}
      />
      <aside
        ref={drawerRef}
        role="dialog"
        aria-modal="true"
        className={`relative flex h-[100dvh] w-full flex-col overflow-y-auto overscroll-contain bg-white shadow-[20px_0_50px_rgba(0,0,0,0.18)] transition-transform duration-300 ease-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between gap-4 px-5 py-5">
          <Link to="/" onClick={onClose} className="inline-flex items-center">
            <img className="h-10 w-auto object-contain brightness-0" src={logo} alt={navigation.logo.alt || t('common.logoAlt')} />
          </Link>
          <button
            type="button"
            aria-label={t('common.close')}
            className="grid h-11 w-11 place-items-center text-lg text-ink transition hover:text-primary"
            onClick={onClose}
          >
            <FaTimes />
          </button>
        </div>

        <nav className="px-5" aria-label={t('mobileNav.drawerAriaLabel')}>
          {drawerItems.map((item) => {
            const active = isActive(item.href)
            const external = /^(https?:|mailto:|tel:)/i.test(item.href)
            const content = (
              <>
                <span>{labelKeys[item.id] && item.label === defaultLabels[item.id] ? t(labelKeys[item.id]) : item.label}</span>
                {external ? <FiArrowUpRight aria-hidden="true" className="text-xl" /> : <FiChevronRight aria-hidden="true" className="text-xl" />}
              </>
            )

            const className = `flex min-h-[76px] w-full items-center justify-between gap-4 border-b border-black/15 text-left text-base font-medium transition hover:text-primary ${
              active ? 'text-primary' : 'text-ink'
            }`

            if (/^(https?:|mailto:|tel:)/i.test(item.href)) {
              return (
                <a key={item.id} href={item.href} className={className} target="_blank" rel="noreferrer" onClick={onClose}>
                  {content}
                </a>
              )
            }

            if (item.href.startsWith('#')) {
              return (
                <a key={item.id} href={item.href} className={className} onClick={onClose}>
                  {content}
                </a>
              )
            }

            return (
              <Link key={item.id} to={item.href} className={className} onClick={onClose}>
                {content}
              </Link>
            )
          })}
        </nav>

        <div className="mt-auto bg-[#f2f2f2] px-5 pb-32 pt-7">
          <p className="text-sm font-semibold text-ink">{t('footer.contact')}</p>
          <div className="mt-4 space-y-3 text-sm text-ink">
            {contact.phone && <a className="flex items-center gap-3 break-all hover:text-primary" href={`tel:${contact.phone.replace(/[^\d+]/g, '')}`}><FiPhone className="shrink-0" aria-hidden="true" />{contact.phone}</a>}
            {contact.email && <a className="flex items-center gap-3 break-all hover:text-primary" href={`mailto:${contact.email}`}><FiMail className="shrink-0" aria-hidden="true" />{contact.email}</a>}
            {(contact.location || t('footer.location')) && <p className="flex items-center gap-3"><FiMapPin className="shrink-0" aria-hidden="true" />{contact.location || t('footer.location')}</p>}
          </div>
          <div className="mt-6 border-t border-black/15 pt-5">
          <p className="text-sm font-semibold text-ink">{t('footer.social')}</p>
          <div className="mt-4 flex gap-3">
            <a
              href={socialHref('facebook', 'https://www.facebook.com/ugandafamilytours')}
              aria-label={t('social.facebook')}
              target="_blank"
              rel="noreferrer"
              className="grid h-10 w-10 place-items-center rounded-full border border-ink text-sm text-ink transition hover:bg-ink hover:text-white"
            >
              <FaFacebookF />
            </a>
            <a
              href={socialHref('instagram', 'https://www.instagram.com/ugandafamilytours/')}
              aria-label="Instagram"
              target="_blank"
              rel="noreferrer"
              className="grid h-10 w-10 place-items-center rounded-full border border-ink text-sm text-ink transition hover:bg-ink hover:text-white"
            >
              <FaInstagram />
            </a>
            <a
              href={socialHref('youtube', 'https://www.youtube.com/@ugandafamilytours/shorts')}
              aria-label={t('social.youtube')}
              target="_blank"
              rel="noreferrer"
              className="grid h-10 w-10 place-items-center rounded-full border border-ink text-sm text-ink transition hover:bg-ink hover:text-white"
            >
              <FaYoutube />
            </a>
          </div>
          </div>
        </div>
      </aside>
    </div>
  )
}
