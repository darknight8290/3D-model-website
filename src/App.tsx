import { useState } from 'react'
import { useLenis } from './hooks/useLenis'
import { useActiveChapter } from './hooks/useActiveChapter'
import { CHAPTERS } from './data/chapters'
import Navbar from './components/Navbar'
import ChapterNav from './components/ChapterNav'
import HUD from './components/HUD'
import Hero from './components/Hero'
import TreeStage from './components/TreeStage'
import AboutPanel from './components/AboutPanel'
import Chapter from './sections/Chapter'
import Finale from './sections/Finale'

export default function App() {
  useLenis()
  const activeId = useActiveChapter()
  const [aboutOpen, setAboutOpen] = useState(false)
  return (
    <>
      <TreeStage activeId={activeId} />
      <Navbar onAbout={() => setAboutOpen(true)} />
      <ChapterNav activeId={activeId} />
      <HUD activeId={activeId} />
      <main className="relative z-10">
        <Hero />
        {CHAPTERS.map((chapter, i) => (
          <Chapter key={chapter.id} chapter={chapter} index={i} />
        ))}
        <Finale onAbout={() => setAboutOpen(true)} />
      </main>
      <AboutPanel open={aboutOpen} onClose={() => setAboutOpen(false)} />
    </>
  )
}
