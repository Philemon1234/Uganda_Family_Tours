import { FaCcMastercard, FaFacebookF, FaInstagram, FaLocationDot, FaPaypal, FaPhone, FaWhatsapp, FaYoutube } from 'react-icons/fa6'
import { MdEmail } from 'react-icons/md'
import { SiVisa } from 'react-icons/si'
import { useTranslation } from 'react-i18next'
import { Logo } from './Logo'
import type { HomeCustomizationContent } from '../types/homeCustomization'

function phoneHrefFromDisplay(phone: string) {
  return `tel:${phone.replace(/[^\d+]/g, '')}`
}

const socials = [
  { id: 'facebook', labelKey: 'social.facebook', href: 'https://www.facebook.com/ugandafamilytours', icon: FaFacebookF },
  { id: 'instagram', labelKey: 'Instagram', href: 'https://www.instagram.com/ugandafamilytours/', icon: FaInstagram },
  { id: 'youtube', labelKey: 'social.youtube', href: 'https://www.youtube.com/@ugandafamilytours/shorts', icon: FaYoutube },
  { id: 'whatsapp', labelKey: 'social.whatsapp', href: 'https://wa.me/256703543027', icon: FaWhatsapp },
]

export function Footer({ customization }: { customization: HomeCustomizationContent }) {
  const { t } = useTranslation()
  const phoneDisplay = customization.footer.phone
  const phoneHref = phoneHrefFromDisplay(phoneDisplay)
  const emailHref = `mailto:${customization.footer.email}`
  const currentYear = new Date().getFullYear()

  return (
    <footer id="site-footer" className="relative bg-dark text-white">
      <div className="container-custom grid grid-cols-1 gap-6 py-7 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1fr] lg:gap-10 lg:py-10">
        <div className="sm:col-span-2 lg:col-span-1">
          <Logo />
          <p className="mt-3 max-w-sm text-xs leading-5 text-white/65 md:mt-5 md:text-sm md:leading-7">{customization.footer.about || t('footer.about')}</p>
        </div>
        <div className="hidden lg:block">
          <h3 className="footer-title font-arson font-bold">{t('footer.contact')}</h3>
          <ul className="mt-3 grid gap-2 text-sm text-white/75 sm:grid-cols-3 md:mt-5 md:block md:space-y-3">
            <li><a className="flex min-w-0 gap-2 transition hover:text-primary md:gap-3" href={phoneHref}><FaPhone className="mt-1 shrink-0 text-white" /><span className="truncate">{phoneDisplay}</span></a></li>
            <li><a className="flex min-w-0 gap-2 transition hover:text-primary md:gap-3" href={emailHref}><MdEmail className="mt-1 shrink-0 text-white" /><span className="truncate">{customization.footer.email}</span></a></li>
            <li className="flex min-w-0 gap-2 md:gap-3"><FaLocationDot className="mt-1 shrink-0 text-white" /><span className="truncate">{customization.footer.location || t('footer.location')}</span></li>
          </ul>
        </div>
        <div className="hidden lg:block">
          <h3 className="footer-title font-arson font-bold">{t('footer.quickLinks')}</h3>
          <ul className="mt-3 space-y-1.5 text-sm text-white/75 md:mt-5 md:space-y-2">
            {customization.footer.quickLinks.map((item) => (
              <li key={item.id}><a className="transition hover:text-primary" href={item.href}>{item.label}</a></li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="footer-title font-arson font-bold">{t('footer.accept')}</h3>
          <div className="mt-3 flex items-center gap-3 text-3xl md:mt-5">
            <SiVisa className="text-[#1a4ba3]" />
            <FaCcMastercard className="text-[#eb001b]" />
            <FaPaypal className="text-[#009cde]" />
          </div>
          <h3 className="footer-title mt-5 hidden lg:block">{t('footer.social')}</h3>
          <div className="mt-3 hidden gap-3 lg:flex">
            {socials.map(({ id, labelKey, href, icon: Icon }) => {
              const social = customization.footer.socials.find(link => link.id.toLowerCase() === id || link.label.toLowerCase() === id || link.href.toLowerCase().includes(`${id}.com`))
              return (
              <a key={labelKey} className="grid h-9 w-9 place-items-center rounded-full border border-white/20 transition hover:border-primary hover:text-primary" href={social?.href || href} target="_blank" rel="noreferrer" aria-label={social?.label || (id === 'instagram' ? 'Instagram' : t(labelKey))}>
                <Icon />
              </a>
              )
            })}
          </div>
        </div>
      </div>
      <div className="border-t border-white/10 py-4 md:py-5">
        <div className="container-custom flex flex-col gap-2 text-xs tracking-[0.005em] text-white/60 md:flex-row md:items-center md:justify-between md:text-sm">
          <p>{t('footer.rights', { year: currentYear })}</p>
          <div className="flex gap-5">
            <a href="#" className="hover:text-primary">{t('footer.privacy')}</a>
            <a href="#" className="hover:text-primary">{t('footer.terms')}</a>
            <button type="button" className="hover:text-primary" onClick={() => window.dispatchEvent(new Event('uft-analytics-preferences'))}>Analytics preferences</button>
          </div>
        </div>
      </div>
      <span id="footer-bottom-sentinel" className="absolute bottom-0 left-0 h-px w-px" aria-hidden="true" />
    </footer>
  )
}
