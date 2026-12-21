import { useScrollStory } from './hooks/useScrollStory'
import Interlude from './components/Interlude'
import { useLenis } from './hooks/useLenis'
import { WhatsAppButton } from './components/ContactForm'
import Navbar from './components/Navbar'
import ChapterNav from './components/ChapterNav'
import Hero from './components/Hero'
import TreeStage from './components/TreeStage'
import About from './sections/About'
import Services from './sections/Services'
import Work from './sections/Work'
import Process from './sections/Process'
import Contact from './sections/Contact'

export default function App() {
  useLenis()
  useScrollStory()
  return (
    <>
      <div className="scroll-progress" aria-hidden="true" />
      <TreeStage />
      <Navbar />
      <ChapterNav />
      <WhatsAppButton />
      <main className="relative z-10">
        <Hero />
        <About />
        <Interlude lines={['Rooted in strategy', 'Shaped by craft']} />
        <Services />
        <Work />
        <Interlude lines={['Built with patience', 'Made to grow']} />
        <Process />
        <Contact />
      </main>
    </>
  )
}