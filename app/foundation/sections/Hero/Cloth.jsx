import { cn } from '@uniweb/kit'

// Circles of 28 on a side, each stitched all the way round: 22 stitches to a circle.
const R = 28
const STITCH = (2 * Math.PI * R) / 22

/** Cloth stitched over in circles, the way worn fabric is made to last, and the patch that mends it. */
export default function Cloth({ className }) {
  return (
    <div aria-hidden="true" className={cn('pointer-events-none', className)}>
      <svg className="absolute inset-0 size-full mask-[linear-gradient(to_top,black_8%,transparent_40%)] lg:mask-[linear-gradient(to_left,black_25%,transparent_48%)]">
        <pattern id="stitched-circles" width={R * 2} height={R * 2} patternUnits="userSpaceOnUse">
          <g fill="none" className="stroke-primary-300" strokeWidth="1.5" strokeDasharray={`${STITCH * 0.6} ${STITCH * 0.4}`} strokeLinecap="round">
            {[[0, 0], [2, 0], [0, 2], [2, 2], [1, 1]].map(([x, y]) => (
              <circle key={`${x}-${y}`} cx={x * R} cy={y * R} r={R} />
            ))}
          </g>
        </pattern>
        <rect width="100%" height="100%" fill="url(#stitched-circles)" />
      </svg>
      <svg viewBox="0 0 240 200" className="absolute right-8 bottom-10 w-44 -rotate-6 lg:top-1/2 lg:right-[14%] lg:bottom-auto lg:w-72 lg:-translate-y-1/2">
        <rect width="240" height="200" rx="3" className="fill-primary-700" />
        <rect x="13" y="13" width="214" height="174" rx="2" fill="none" className="stroke-accent-400" strokeWidth="4" strokeDasharray="11 8" strokeLinecap="round" />
      </svg>
    </div>
  )
}
