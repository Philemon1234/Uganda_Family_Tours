import { FaTripadvisor } from 'react-icons/fa'
import { FiHeart, FiShield, FiUsers } from 'react-icons/fi'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { tripAdvisorUrl } from '../data/reviews'
import teamImage from '../assets/team.png'

const reasonIcons = { shield: FiShield, users: FiUsers, heart: FiHeart }
type AboutOptions = typeof import('../data/aboutDefaults.json')
export function WhyBookWithUs({ content }: { content?: AboutOptions } = {}) {
  const { t } = useTranslation()
  const reasons = [
    { icon: reasonIcons[content?.whyIcon1 as keyof typeof reasonIcons] || FiShield, title: content?.why1Title ?? t('whyBook.confidence.title', 'Book with Confidence'), text: content?.why1Text ?? t('whyBook.confidence.text', 'From planning to the end of your journey, our local team provides logistical support and expert guidance.') },
    { icon: reasonIcons[content?.whyIcon2 as keyof typeof reasonIcons] || FiUsers, title: content?.why2Title ?? t('whyBook.trust.title', 'Trusted by Travellers'), text: content?.why2Text ?? t('whyBook.trust.text', 'Our guests share their experiences of travelling with our knowledgeable local guides on Tripadvisor.') },
    { icon: reasonIcons[content?.whyIcon3 as keyof typeof reasonIcons] || FiHeart, title: content?.why3Title ?? t('whyBook.purpose.title', 'Travel with Purpose'), text: content?.why3Text ?? t('whyBook.purpose.text', 'Discover Uganda through meaningful travel that supports local communities and values conservation.') },
  ]

  return (
    <section className="bg-dark pt-16 text-white md:pt-24" aria-labelledby="why-book-title">
      <div className="mx-auto max-w-6xl px-6">
        <h2 id="why-book-title" className="font-arson text-center text-3xl md:text-4xl">{content?.whyTitle ?? t('whyBook.title', 'Why book with us?')}</h2>
        <div className="mt-12 grid gap-10 sm:grid-cols-2 lg:mt-16 lg:grid-cols-3 lg:gap-14">
          {reasons.map(({ icon: Icon, title, text }) => (
            <div key={title} className="text-center sm:text-left">
              <div className="flex min-h-14 items-center justify-center gap-4 border-b border-white/25 pb-4 sm:justify-start">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/40 text-[#fb770d]"><Icon aria-hidden="true" className="h-5 w-5" /></span>
                <h3 className="font-arson text-xl font-semibold">{title}</h3>
              </div>
              <p className="mt-5 text-sm leading-7 text-white/80 md:text-base">{text}</p>
            </div>
          ))}
        </div>
        <div className="mt-14 border-t border-white/25 pt-8 text-center md:mt-16">
          <a href={content?.reviewsUrl || tripAdvisorUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-3 text-sm font-semibold underline underline-offset-4 transition hover:text-[#fb770d] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
            <FaTripadvisor aria-hidden="true" className="h-6 w-6" />
            {content?.whyReviews ?? t('whyBook.reviews', 'Read our traveller reviews on Tripadvisor')}
          </a>
        </div>
      </div>
      <div className="relative mt-16 flex min-h-[400px] w-full items-center justify-center overflow-hidden px-6 py-16 text-center md:mt-20 md:min-h-[500px]" role="region" aria-labelledby="travel-experts-title">
        <img src={content?.teamImage || teamImage} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover object-center" />
        <div className="absolute inset-0 bg-black/50" />
        <div className="relative max-w-3xl">
          <h2 id="travel-experts-title" className="font-arson text-2xl leading-tight md:text-3xl lg:text-4xl">{content?.teamTitle ?? t('whyBook.team.title', 'Meet Your African Travel Experts')}</h2>
          <Link to="/about" className="btn-primary mt-7 !px-6 !py-3 !text-xs focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">{content?.teamButton ?? t('whyBook.team.button', 'Get to know our team')}</Link>
        </div>
      </div>
    </section>
  )
}
