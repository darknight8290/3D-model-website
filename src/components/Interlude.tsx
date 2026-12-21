// Large lines that slide past each other as you scroll between chapters.
export default function Interlude({ lines }: { lines: string[] }) {
  return (
    <div className="interlude">
      {lines.map((line) => <p key={line}>{line}</p>)}
    </div>
  )
}
