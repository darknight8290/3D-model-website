import { useScrollStory } from './hooks/useScrollStory'
import Interlude from './components/Interlude'
import { useLenis } from './hooks/useLenis'
import { WhatsAppButton } from './components/ContactForm'
import Loader from './components/Loader'
import Controls from './components/Controls'
import FAQ from './sections/FAQ'
import Navbar from './components/Navbar'
import ChapterNav from './components/ChapterNav'
import Hero from './components/Hero'
import { lazy, Suspense } from 'react'
import ErrorBoundary from './components/ErrorBoundary'
import Founders from './sections/Founders'
import Team from './sections/Team'
import About from './sections/About'
import Services from './sections/Services'
import Work from './sections/Work'
import Process from './sections/Process'
import Contact from './sections/Contact'

// the 3D scene loads in its own file, so the page text appears first
const TreeStage = lazy(() => import('./components/TreeStage'))

export default function App() {
  useLenis()
  useScrollStory()
  return (
    <>
      <Loader />
      <Controls />
      <div className="scroll-progress" aria-hidden="true" />
      <ErrorBoundary>
        <Suspense fallback={null}>
          <TreeStage />
        </Suspense>
      </ErrorBoundary>
      <Navbar />
      <ChapterNav />
      <WhatsAppButton />
      <main className="relative z-10">
        <Hero />
        <About />
        <Founders />
        <Interlude lines={['Rooted in strategy', 'Shaped by craft']} />
        <Services />
        <Work />
        <Interlude lines={['Built with patience', 'Made to grow']} />
        <Process />
        <Team />
        <FAQ />
        <Contact />
      </main>
    </>
  )
}