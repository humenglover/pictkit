export function ToolIcon({ name }: { name: string }) {
  return (
    <img
      className="pk-glyph"
      aria-hidden="true"
      alt=""
      src={'/tools/' + name + '.svg'}
      width={128}
      height={96}
    />
  )
}
