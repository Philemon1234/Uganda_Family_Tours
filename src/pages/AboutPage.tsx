import { FiArrowRight } from 'react-icons/fi'
import welcomeImage from '../assets/james-uganda-family-tours-safari.jpg'
import originsImage from '../assets/footer/UFT Website Work-01.jpg'
import impactImage from '../assets/pic1.jpg'
import aboutFooterImage from '../assets/footer/UFT Website Work-02.jpg'
import aboutBackground from '../assets/UFT Abouts Part-01.png'
import { MotionReveal } from '../components/MotionReveal'
import { FooterImageBand } from '../components/FooterImageBand'
import { SectionHeader } from '../components/SectionHeader'

type AboutPageProps = { onInquiry: () => void }

export function AboutPage({ onInquiry }: AboutPageProps) {
  return (
    <main className="about-page bg-[#FECF97] pt-16 text-ink md:pt-24">
      <img className="about-fixed-background" src={aboutBackground} alt="" aria-hidden="true" />
      <section className="bg-[#FECF97] pb-14 pt-5 md:pb-20 md:pt-10">
        <div className="container-custom [&_h2]:text-ink [&_p]:text-[#4f4a32]">
          <SectionHeader title="About Us" description="Africa is our home. Uganda is our story. You are part of our family." />
        </div>
      </section>

      <section className="section-padding bg-[#FECF97]">
        <div className="container-custom grid items-start gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <MotionReveal className="lg:sticky lg:top-28">
            <div className="overflow-hidden rounded-[1.75rem] shadow-[0_22px_55px_rgba(17,24,39,0.13)]">
              <img className="aspect-[4/3] w-full object-cover lg:aspect-[4/5]" src={welcomeImage} alt="Uganda Family Tours safari experience" />
              <p className="bg-ink px-7 py-6 font-arson text-xl font-bold leading-snug text-white sm:px-9 sm:text-2xl">Africa is our home. Uganda is our story. You are part of our family.</p>
            </div>
          </MotionReveal>
          <MotionReveal delay={80}>
            <p className="luxury-script text-2xl leading-none text-ink md:text-3xl">Meet our Founder</p>
            <h2 className="font-arson mt-2 text-3xl font-bold leading-tight text-ink md:text-4xl">Jackson Otwikende</h2>
            <p className="mt-3 font-semibold text-ink">Founder &amp; CEO | Uganda Family Tours and Safari Company</p>
            <div className="mt-6 space-y-5 text-base leading-8 text-[#4f4a32] md:text-lg">
              <p>My name is Jackson Otwikende, Founder and CEO of Uganda Family Tours and Safari Company, a locally owned tour operator based in Kampala, Uganda.</p>
              <p>My story begins in Pakwach, a historic town along the legendary River Nile in Uganda's Albertine region, traditionally associated in the local Luo language with the meaning "Place of the Leopards."</p>
              <p>Growing up surrounded by the Nile, rich cultural traditions, breathtaking landscapes, and the wildlife heritage of neighbouring Murchison Falls National Park shaped my deep appreciation for Uganda. Among the stories passed down through generations is the legendary tale of the Spear and the Bead, a treasured part of our land and cultural heritage.</p>
              <p>My journey in tourism began in 2014 as a tour guide. Years of sharing Uganda with travellers inspired me to establish Uganda Family Tours and Safari Company, with a vision to showcase Uganda in its most authentic and unscripted way.</p>
              <p>Today, we invite travellers to go beyond sightseeing—to connect with our people, experience our cultures, discover our natural heritage, and become part of our family.</p>
              <p>I believe tourism should create meaningful experiences while supporting communities and preserving the heritage that makes us who we are.</p>
            </div>
          </MotionReveal>
        </div>
      </section>

      <section className="section-padding bg-[#FECF97]">
        <div className="container-custom grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
          <MotionReveal>
            <h2 className="font-arson text-3xl font-bold leading-tight text-ink md:text-4xl">Why Uganda Family Tours?</h2>
            <span className="mt-4 block h-0.5 w-12 bg-ink" />
            <div className="mt-6 space-y-5 text-base leading-8 text-[#4f4a32] md:text-lg">
              <p>We are proud of Uganda—our home, our identity, and one of the few places on Earth where the past and the future come together in one extraordinary journey.</p>
              <p>Imagine a land where ancient traditions live alongside modern discoveries, where timeless landscapes meet new adventures, and where every journey reveals another side of Africa.</p>
              <p>One day, you're immersed in the vibrant energy of our cities and the warmth of our people. The next, you're standing face to face with mountain gorillas in their natural habitat. And before you know it, you're drifting along the legendary River Nile on a relaxing cruise.</p>
              <p>We believe nobody can tell our story better than we can. That's why every guest becomes part of our ever-growing family. Through meaningful travel experiences, we welcome you to discover our home, connect with our people, and become part of our story.</p>
            </div>
          </MotionReveal>
          <MotionReveal delay={90} className="lg:h-full">
            <div className="h-full overflow-hidden rounded-[1.75rem] shadow-soft">
              <img className="aspect-[4/3] w-full object-cover lg:aspect-auto lg:h-full" src={originsImage} alt="A safari experience in Uganda" />
            </div>
          </MotionReveal>
        </div>
      </section>

      <section className="section-padding bg-[#FECF97]">
        <div className="container-custom mx-auto max-w-4xl text-center">
          <MotionReveal>
            <h2 className="font-arson text-3xl font-bold leading-tight text-ink md:text-4xl">What Do Our Guests Get?</h2>
            <span className="mx-auto mt-4 block h-0.5 w-12 bg-ink" />
            <div className="mt-6 space-y-5 text-base leading-8 text-[#4f4a32] md:text-lg">
              <p>We don't promise to offer the cheapest safaris on the internet. Instead, we offer something far more valuable: peace of mind, trust, and the confidence that your money is well spent.</p>
              <p>From the initial planning stages to the completion of your journey, we provide prompt logistical support, seamless arrangements, and expert guidance every step of the way.</p>
              <p>Our guides and trip planners are passionate locals who genuinely love this land, understand its people and cultures, and care deeply about the experiences we create and the reputation of our homeland.</p>
              <p>With us, you're not just booking a safari. You're travelling with people who care.</p>
            </div>
          </MotionReveal>
        </div>
      </section>

      <section className="section-padding bg-[#FECF97]">
        <div className="container-custom grid gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:gap-16">
          <MotionReveal className="lg:h-full">
            <div className="h-full overflow-hidden rounded-[1.75rem] shadow-soft">
              <img className="aspect-[4/3] w-full object-cover lg:aspect-auto lg:h-full" src={impactImage} alt="Community experience in Uganda" />
            </div>
          </MotionReveal>
          <MotionReveal delay={80}>
            <h2 className="font-arson text-3xl font-bold leading-tight text-ink md:text-4xl">Our Impact – Tourism That Gives Back</h2>
            <div className="mt-6 space-y-5 text-base leading-8 text-[#4f4a32] md:text-lg">
              <p>Our greatest contribution is supporting initiatives that empower communities living around conservation areas. For generations, these communities have shared their land and natural resources with wildlife. However, the changing relationship between communities and protected areas has left some families facing economic hardship and social challenges, with women and children often among the most affected.</p>
              <p>Recognising these challenges inspired us to establish the Tujenge Project, an initiative dedicated to creating opportunities through education and economic empowerment.</p>
              <p>Through Tujende, we support the education of girls by helping them stay in school, while empowering single mothers by connecting them with markets for their handmade crafts and artwork.</p>
              <p>We believe conservation and community wellbeing should go hand in hand. Through responsible tourism, we want local communities to become active beneficiaries of the natural and cultural heritage they help protect.</p>
            </div>
            <button className="mt-8 inline-flex items-center justify-center gap-2 rounded-full border border-ink bg-ink px-7 py-4 text-sm font-bold uppercase tracking-[0.1em] text-white transition hover:-translate-y-0.5 hover:bg-transparent hover:text-ink" type="button" onClick={onInquiry}>Ask about responsible travel <FiArrowRight /></button>
          </MotionReveal>
        </div>
      </section>
      <FooterImageBand src={aboutFooterImage} alt="Discover Uganda with Uganda Family Tours" zoom={1.14} />
    </main>
  )
}
