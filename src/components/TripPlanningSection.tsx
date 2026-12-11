import { FiCalendar, FiHeadphones, FiSun } from 'react-icons/fi'
import { FaTripadvisor } from 'react-icons/fa'
import { useTranslation } from 'react-i18next'
import teamImage from '../assets/james-uganda-family-tours-safari.jpg'
import { tripAdvisorUrl } from '../data/reviews'
import { WhyBookWithUs } from './WhyBookWithUs'

const planningIcons = { headphones: FiHeadphones, calendar: FiCalendar, sun: FiSun }
type AboutOptions = typeof import('../data/aboutDefaults.json')
export function TripPlanningSection({ onInquiry, content }: { onInquiry: () => void; content?: AboutOptions }) {
  const { t } = useTranslation()
  const steps = [
    { icon: planningIcons[content?.planningIcon1 as keyof typeof planningIcons] || FiHeadphones, text: content?.planningStep1 ?? t('tripPlanning.step1', 'Describe your dream trip') },
    { icon: planningIcons[content?.planningIcon2 as keyof typeof planningIcons] || FiCalendar, text: content?.planningStep2 ?? t('tripPlanning.step2', 'A travel expert will help curate your experience') },
    { icon: planningIcons[content?.planningIcon3 as keyof typeof planningIcons] || FiSun, text: content?.planningStep3 ?? t('tripPlanning.step3', 'Confirm & start packing') },
  ]

  return (
    <>
    <section className="bg-[#f2f2f0] px-6 py-16 text-ink md:py-20" aria-labelledby="trip-planning-title">
      <div className="mx-auto grid max-w-6xl items-center gap-12 md:grid-cols-2 md:gap-0">
        <div className="md:border-r md:border-black/15 md:pr-12">
          <h2 id="trip-planning-title" className="font-arson border-b border-black/15 pb-4 text-3xl">{content?.planningHeading ?? t('tripPlanning.how', 'How it works')}</h2>
          <ol className="mt-7 space-y-6">
            {steps.map(({ icon: Icon, text }, index) => (
              <li key={text} className="flex items-center gap-4 text-lg sm:text-xl">
                <Icon aria-hidden="true" className="h-7 w-7 shrink-0 text-black/50" />
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-ink text-sm font-bold text-white">{index + 1}</span>
                <span>{text}</span>
              </li>
            ))}
          </ol>
        </div>
        <div className="text-center md:pl-12">
          <img src={content?.planningImage || teamImage} alt="" className="mx-auto h-28 w-28 rounded-full object-cover object-center" />
          <h2 className="font-arson mt-5 text-3xl">{content?.planningTitle ?? t('tripPlanning.title', "Let's plan your trip")}</h2>
          <p className="mx-auto mt-3 max-w-md text-lg">{content?.planningDescription ?? t('tripPlanning.description', 'Enquire now and a travel expert will help you plan your experience.')}</p>
          <button type="button" onClick={onInquiry} className="mt-6 rounded-full bg-[#68964d] px-8 py-4 text-sm font-bold uppercase tracking-wide text-white transition hover:bg-[#50783a] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#50783a]">{content?.planningButton ?? t('tripPlanning.button', 'Speak with an expert')}</button>
          <div className="mt-6 border-t border-black/10 pt-5">
            <a href={content?.reviewsUrl || tripAdvisorUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-sm underline underline-offset-4 hover:text-[#50783a]"><FaTripadvisor aria-hidden="true" className="h-5 w-5" />{content?.planningReviews ?? t('tripPlanning.reviews', 'Read our reviews on Tripadvisor')}</a>
          </div>
        </div>
      </div>
    </section>
    <WhyBookWithUs content={content} />
    </>
  )
}
