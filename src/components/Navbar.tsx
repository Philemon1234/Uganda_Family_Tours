import { useEffect, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import navbarLogo from '../assets/New logo.png'
import { LanguageSwitcher } from './LanguageSwitcher'
import type { HomeCustomizationContent } from '../types/homeCustomization'
import { isSafeHeroLink } from '../utils/heroSlider'

type NavbarProps = {
  customization: HomeCustomizationContent
  onInquiry: () => void
}

export function Navbar({ customization, onInquiry }: NavbarProps) {
  const { t } = useTranslation()
  const location = useLocation()
  const [isAtFooterBottom, setIsAtFooterBottom] = useState(false)
  const [isPastHero, setIsPastHero] = useState(false)
  const configuredHref = customization.nav.inquiryButton.href?.trim() || '#inquiry'
  const ctaHref = isSafeHeroLink(configuredHref) ? configuredHref : '#inquiry'

  useEffect(() => {
    const mediaQuery = window.matchMedia('(max-width: 1023px)')
    const sentinel = document.getElementById('footer-bottom-sentinel')

    if (!sentinel || !mediaQuery.matches) {
      setIsAtFooterBottom(false)
      return
    }

    const observer = new IntersectionObserver(
      ([entry]) => setIsAtFooterBottom(entry.isIntersecting),
      {
        root: null,
        threshold: 1,
      },
    )

    observer.observe(sentinel)

    return () => observer.disconnect()
  }, [location.pathname])

  useEffect(() => {
    function updateHeaderState() {
      const isHome = location.pathname === '/'
      const isAbout = location.pathname === '/about' || location.pathname.startsWith('/about/')
      if (!isHome && !isAbout) {
        setIsPastHero(true)
        return
      }

      const heroSection = document.querySelector(isHome ? '.home-hero-section' : '.about-hero-section')
      if (heroSection instanceof HTMLElement) {
        setIsPastHero(heroSection.getBoundingClientRect().bottom < 96)
      } else {
        setIsPastHero(isAbout || window.scrollY > window.innerHeight * 0.9 - 96)
      }
    }

    updateHeaderState()
    window.addEventListener('scroll', updateHeaderState, { passive: true })
    window.addEventListener('resize', updateHeaderState)

    return () => {
      window.removeEventListener('scroll', updateHeaderState)
      window.removeEventListener('resize', updateHeaderState)
    }
  }, [location.pathname])

  return (
    <header
      className={`site-header fixed left-0 right-0 top-0 z-40 border-b text-white shadow-[0_12px_35px_rgb(0_0_0_/_0.16)] backdrop-blur-sm transition-[background-color,border-color,box-shadow] duration-300 ${
        isPastHero
          ? 'border-white/10 bg-[#25424C] shadow-[0_14px_38px_rgb(0_0_0_/_0.2)]'
          : 'border-white/15 bg-transparent'
      } ${
        isAtFooterBottom ? 'site-header-hidden-mobile' : ''
      }`}
    >
      <nav className="container-custom flex min-h-15 items-center justify-between py-2">
        <NavLink className="shrink-0" to="/" aria-label={t('navbar.homeAria')}>
          <img
            className="block h-9 w-auto object-contain md:h-10"
            src={navbarLogo}
            alt={customization.nav.logo.alt || 'Uganda Family Tours'}
            onError={event => { if (event.currentTarget.getAttribute('src') !== navbarLogo) event.currentTarget.src = navbarLogo }}
          />
        </NavLink>

        <div className="hidden items-center gap-7 lg:flex">
          {customization.nav.links.filter(item => isSafeHeroLink(item.href)).map((item) => (
            <NavLink
              key={item.id}
              to={item.href}
              className={({ isActive }) =>
                `navbar-link group flex items-center gap-1.5 py-4 text-[0.78rem] font-medium uppercase text-white transition hover:text-white ${
                  isActive
                    ? `underline decoration-2 underline-offset-[14px] ${isPastHero ? 'decoration-white' : 'decoration-primary'}`
                    : 'text-white'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <LanguageSwitcher />
          <a
            className="navbar-inquiry-button hidden lg:inline-flex"
            href={ctaHref}
            onClick={event => { if (ctaHref === '#inquiry') { event.preventDefault(); onInquiry() } }}
            style={{ backgroundColor: isPastHero ? '#FB770D' : customization.nav.inquiryButton.color }}
          >
            {customization.nav.inquiryButton.text || t('navbar.talkToSpecialist')}
          </a>
        </div>
      </nav>
    </header>
  )
}
