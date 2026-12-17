import { useEffect, useState } from 'react'
import { Route, Routes, useLocation, useParams } from 'react-router-dom'
import { Navbar } from './components/Navbar'
import { Footer } from './components/Footer'
import { TripPlanningSection } from './components/TripPlanningSection'
import { BookingModal } from './components/BookingModal'
import { InquiryModal } from './components/InquiryModal'
import { GuidedInquiry } from './components/GuidedInquiry'
import { WebsiteAnalyticsTracker } from './components/WebsiteAnalyticsTracker'
import { ScrollToTop } from './components/ScrollToTop'
import { MobileBottomNav } from './components/navigation/MobileBottomNav'
import { HomePage } from './pages/HomePage'
import { ToursPage } from './pages/ToursPage'
import { ItineraryPage } from './pages/ItineraryPage'
import { AboutPage, AboutDetailPage } from './pages/AboutPage'
import { tours, type Tour } from './data/tours'
import { defaultHomeCustomization } from './services/homeCustomizationDefaults'
import { getPublishedHomepageCustomization, subscribeToHomepageCustomizationChanges } from './services/homeCustomizationService'
import type { HomeCustomizationContent } from './types/homeCustomization'

function App() {
  const [isBookingOpen, setIsBookingOpen] = useState(false)
  const [isInquiryOpen, setIsInquiryOpen] = useState(false)
  const [isGuidedInquiryOpen, setIsGuidedInquiryOpen] = useState(false)
  const [bookingTour, setBookingTour] = useState<Tour | undefined>(tours[0])
  const [activeTourPackageId, setActiveTourPackageId] = useState<string | undefined>()
  const [inquiryPackageId, setInquiryPackageId] = useState<string | undefined>()
  const [homeCustomization, setHomeCustomization] = useState<HomeCustomizationContent>(defaultHomeCustomization)
  const location = useLocation()

  useEffect(() => {
    let isMounted = true
    let isRefreshing = false

    async function loadCustomization() {
      if (isRefreshing) return
      isRefreshing = true
      try {
        const customization = await getPublishedHomepageCustomization()
        if (isMounted) setHomeCustomization(current => JSON.stringify(current) === JSON.stringify(customization) ? current : customization)
      } catch {
        // Retain the last published snapshot during temporary failures.
        console.warn('Unable to refresh published homepage customization. Retaining the current configuration.')
      } finally { isRefreshing = false }
    }

    void loadCustomization()
    const unsubscribe = subscribeToHomepageCustomizationChanges(() => {
      void loadCustomization()
    })

    return () => {
      isMounted = false
      unsubscribe()
    }
  }, [])

  const openBooking = (tour = tours[0]) => {
    setBookingTour(tour)
    setIsBookingOpen(true)
  }

  const openInquiry = () => {
    setInquiryPackageId(location.pathname.startsWith('/tours/') ? activeTourPackageId : undefined)
    setIsInquiryOpen(true)
  }


  return (
    <div className="min-h-screen bg-white pb-24 font-sans text-ink lg:pb-0">
      <ScrollToTop />
      <WebsiteAnalyticsTracker />
      <Navbar customization={homeCustomization} onInquiry={openInquiry} />
      <div key={location.pathname} className="page-transition">
        <Routes>
          <Route path="/" element={<HomePage customization={homeCustomization} onInquiry={openInquiry} />} />
          <Route path="/about" element={<AboutPage onInquiry={() => setIsGuidedInquiryOpen(true)} />} />
          <Route path="/about/:slug" element={<AboutDetailPage onInquiry={() => setIsGuidedInquiryOpen(true)} />} />
          <Route path="/tours" element={<ToursPage onInquiry={openInquiry} />} />
          <Route path="/tours/:tourId" element={<ItineraryRoute onBook={openBooking} onPackageLoad={setActiveTourPackageId} />} />
        </Routes>
      </div>
      {location.pathname.startsWith('/tours/') && <TripPlanningSection onInquiry={openInquiry} />}
      <Footer customization={homeCustomization} />
      <MobileBottomNav navigation={homeCustomization.nav} contact={homeCustomization.footer} />
      <BookingModal isOpen={isBookingOpen} tour={bookingTour} onClose={() => setIsBookingOpen(false)} />
      <InquiryModal isOpen={isInquiryOpen} packageId={inquiryPackageId} onClose={() => setIsInquiryOpen(false)} />
      {isGuidedInquiryOpen && <GuidedInquiry onClose={() => setIsGuidedInquiryOpen(false)} />}
    </div>
  )
}

function ItineraryRoute({
  onBook,
  onPackageLoad,
}: {
  onBook: (tour?: Tour) => void
  onPackageLoad: (packageId: string) => void
}) {
  const { tourId } = useParams()
  return <ItineraryPage slug={tourId ?? ''} onBook={onBook} onPackageLoad={onPackageLoad} />
}

export default App
