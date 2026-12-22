import { Prose } from '@uniweb/kit'

export default function Text({ content, block }) {
  return (
    <div className="mx-auto max-w-(--max-content-width) px-6 py-(--section-padding-y)">
      <Prose content={content} block={block} className="max-w-[66ch]" />
    </div>
  )
}
