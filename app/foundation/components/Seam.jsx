import { cn } from '@uniweb/kit'

/**
 * A running stitch, sewn as far as something has come and chalked the rest of the way. The home
 * page draws one over its steps, and the app one for each repair, so both say "how far along" the
 * same way. The words beside it say it too, so a screen reader passes over it.
 *
 * @param {{ sewn?: number, moving?: boolean, className?: string }} props - `sewn`: how much of it, from 0 to 1
 */
export default function Seam({ sewn = 1, moving = false, className }) {
  return (
    <svg aria-hidden="true" height="8" className={cn('block w-full overflow-visible', className)}>
      {sewn < 1 && (
        <line x1="2" y1="4" x2="100%" y2="4" className="stroke-neutral-300" strokeWidth="2" strokeDasharray="1 9" strokeLinecap="round" />
      )}
      {sewn > 0 && (
        <line
          x1="3"
          y1="4"
          x2={`${sewn * 100}%`}
          y2="4"
          className={cn('stroke-accent-500', moving && 'motion-safe:animate-[sew_1.2s_linear_infinite]')}
          strokeWidth="4"
          strokeDasharray="11 8"
          strokeLinecap="round"
        />
      )}
    </svg>
  )
}
