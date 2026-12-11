import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { FiArrowRight } from 'react-icons/fi'
import welcomeImage from '../assets/james-uganda-family-tours-safari.jpg'
import originsImage from '../assets/footer/UFT Website Work-01.jpg'
import impactImage from '../assets/pic1.jpg'
import gorillaImage from '../assets/gorilla-7708328_1280.jpg'
import lionImage from '../assets/cover_1669-Tree-Climbing-Lions.jpg'
import footerImage from '../assets/footer/UFT Website Work-02.jpg'
import { TripPlanningSection } from '../components/TripPlanningSection'
import { supabase } from '../lib/supabaseClient'
import defaults from '../data/aboutDefaults.json'

type Content = typeof defaults
const images: Record<string, string> = { 'our-story': welcomeImage, 'why-uganda-family-tours': originsImage, 'what-our-guests-get': footerImage, 'our-impact': impactImage }

const cardImages: Record<string, string> = { ...images, 'why-uganda-family-tours': gorillaImage, 'what-our-guests-get': lionImage }

function useAboutContent() {
  const [content, setContent] = useState<Content>(defaults)
  useEffect(() => {
    if (!supabase) return
    let mounted = true
    const client = supabase
    async function load() {
      const { data, error } = await client.from('homepage_customizations').select('published_content').eq('page_key', 'about').maybeSingle()
      if (!error && mounted && data?.published_content && Object.keys(data.published_content).length) {
        setContent({ ...defaults, ...data.published_content } as Content)
      }
    }
    void load()
    const channel = client.channel('about-customization').on('postgres_changes', { event: '*', schema: 'public', table: 'homepage_customizations', filter: 'page_key=eq.about' }, () => { void load() }).subscribe()
    return () => { mounted = false; void client.removeChannel(channel) }
  }, [])
  return content
}
function Paragraphs({ text }: { text: string }) {
  return <div className="space-y-5 text-base leading-8 text-[#4f4a32] md:text-lg">{text.split(/\n\s*\n/).filter(Boolean).map((paragraph, index) => <p key={index}>{paragraph}</p>)}</div>
}
function Hero({ image, title }: { image: string; title: string }) {
  return <section className="relative flex min-h-[75svh] items-center justify-center overflow-hidden bg-ink px-5 pb-14 pt-28 text-center text-white md:min-h-[85svh] lg:min-h-[95vh]"><img src={image} alt="" className="absolute inset-0 h-full w-full object-cover object-center" /><div className="absolute inset-0 bg-black/20" /><div className="relative w-full max-w-3xl"><h1 className="font-arson break-words text-4xl font-bold md:text-6xl">{title}</h1></div></section>
}
export function AboutPage({ onInquiry }: { onInquiry: () => void }) {
  const content = useAboutContent()
  return <main className="bg-[#FECF97] text-ink">
    <Hero image={content.heroImage || originsImage} title={content.title} />
    {content.intro && <p className="bg-[#FECF97] px-6 pt-12 text-center text-xl">{content.intro}</p>}
    <section className="section-padding"><div className="container-custom mx-auto max-w-4xl">
      <div className="text-center"><p className="luxury-script text-2xl md:text-3xl">{content.founderHeading}</p><img src={content.founderImage || welcomeImage} alt={content.founderName} className="mx-auto mt-6 h-32 w-32 rounded-full object-cover" /><p className="mt-4 text-xl font-bold">{content.founderName}</p><p className="mb-6 mt-3 font-semibold">{content.founderRole}</p><Paragraphs text={content.founderIntro} />{content.sections.some(s => s.slug === 'our-story' && s.active) && <Link to="/about/our-story" className="mt-7 inline-flex items-center gap-2 font-bold text-ink underline underline-offset-4">{content.storyLinkText} <FiArrowRight /></Link>}</div>
    </div></section>
    <section className="bg-[#f8ead9] py-16 md:py-24"><div className="container-custom"><div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{content.sections.map((section) => section.active && <Link key={section.slug} to={`/about/${section.slug}`} className="group relative flex aspect-[6/5] items-end overflow-hidden bg-ink focus-visible:outline focus-visible:outline-4 focus-visible:outline-orange-500"><img src={section.image || cardImages[section.slug] || originsImage} alt="" className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105" /><span className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/20 to-transparent" /><span className="relative p-6 text-white"><span className="font-arson block text-lg font-medium">{section.title}</span>{section.description && <span className="mt-2 block text-sm leading-5">{section.description}</span>}</span></Link>)}</div></div></section>
    <TripPlanningSection onInquiry={onInquiry} content={content} />
  </main>
}
export function AboutDetailPage({ onInquiry }: { onInquiry: () => void }) {
  const { slug } = useParams()
  const content = useAboutContent()
  const index = content.sections.findIndex(s => s.slug === slug && s.active)
  const section = content.sections[index]
  if (!section) return <main className="container-custom min-h-[50vh] pt-36"><h1 className="font-arson text-3xl font-bold">Page not found</h1><Link className="mt-6 inline-block underline" to="/about">Return to About Us</Link></main>
  return <main className="bg-[#FECF97] text-ink"><Hero image={section.heroImage || section.image || images[section.slug] || originsImage} title={section.title} /><section className="section-padding"><div className="container-custom mx-auto max-w-4xl text-center"><Link to="/about" className="mb-8 inline-block font-semibold underline underline-offset-4">&larr; {content.backLinkText}</Link><h2 className="font-arson mb-7 text-3xl font-bold md:text-4xl">{section.title}</h2><Paragraphs text={section.body} /></div></section><TripPlanningSection onInquiry={onInquiry} content={content} /></main>
}
