/** Spread evenly without looking regular. */
const STARS = Array.from({ length: 45 }, (_, i) => ({
  x: ((i * 0.7549) % 1) * 480,
  y: ((i * 0.5698) % 1) * 90,
  r: i % 4 === 0 ? 1 : 0.6,
}))

/** The hills of Personal OS: by day in the light theme, at dusk in the dark one. */
export function Landscape({ className }: { className: string }) {
  return (
    <svg aria-hidden viewBox="0 0 480 160" preserveAspectRatio="xMaxYMid slice" className={className}>
      <defs>
        <linearGradient id="sky" x2="0" y2="1">
          <stop className="[stop-color:#cfc8fb] dark:[stop-color:#272443]" />
          <stop offset=".59" className="[stop-color:#f3dcea] dark:[stop-color:#8875c5]" />
          <stop offset="1" className="[stop-color:#ffd9c4] dark:[stop-color:#f0ac98]" />
        </linearGradient>
      </defs>
      <path fill="url(#sky)" d="M0 0H480V160H0z" />
      <g className="hidden fill-[#eee1ff] opacity-70 dark:block">
        {STARS.map(({ x, y, r }) => (
          <circle key={x} cx={x} cy={y} r={r} />
        ))}
      </g>
      <circle cx="398" cy="62" r="25" className="fill-[#fff6ea] dark:fill-[#ffdfc7]" />
      <path
        className="fill-[#c3b8f3] dark:fill-[#7667ad]"
        d="M0 110L171 87 205 94 250 70 277 88 298 83 332 101 375 79 393 82 440 49 480 64V160H0Z"
      />
      <path
        className="fill-[#a99ce8] dark:fill-[#504788]"
        d="M0 120L180 92 223 104 262 90 311 114 356 99 392 92 427 74 480 89V160H0Z"
      />
      <path
        className="fill-[#9184da] dark:fill-[#373261]"
        d="M0 96L160 83 242 116 295 126 344 116 402 98 436 101 480 78V160H0Z"
      />
      <path
        className="fill-[#7a6ccb] dark:fill-[#201f3b]"
        d="M0 112L157 99 211 121 270 136 317 142 384 120 422 114 480 94V160H0Z"
      />
    </svg>
  )
}
