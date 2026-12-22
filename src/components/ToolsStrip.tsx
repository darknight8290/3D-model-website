const tools = ['Figma', 'React', 'Three.js', 'GSAP', 'TypeScript', 'Tailwind', 'Vite', 'Blender', 'Node.js', 'Framer']

// Slowly moving list of tools. Replace with the ones you really use.
export default function ToolsStrip() {
  return (
    <div aria-label="Tools we use" className="tools-strip overflow-hidden py-16">
      <div className="marquee-track flex w-max gap-14 text-[11px] uppercase tracking-[0.35em] text-paper/55">
        {[...tools, ...tools].map((t, i) => <span key={i}>{t}</span>)}
      </div>
    </div>
  )
}
