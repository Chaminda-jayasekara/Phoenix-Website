import Link from "next/link";

// Small inline icons (no extra dependency).
const icons = {
  play: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
      <rect x="3" y="4" width="18" height="16" rx="3" />
      <path d="M10 9l5 3-5 3V9z" fill="currentColor" />
    </svg>
  ),
};

function Arrow() {
  return (
    <span className="text-flame2 text-lg transition-transform duration-200 group-hover:translate-x-1" aria-hidden>
      →
    </span>
  );
}

export default function QuickLinks() {
  return (
    <section className="mb-8" aria-label="Quick links">
      <div className="flex items-center gap-3 mb-3">
        <div className="text-[12.5px] text-muted font-semibold tracking-wide">Quick Links</div>
        <div className="h-px flex-1 bg-gradient-to-r from-border to-transparent" />
      </div>

      {/* Featured: After Movie voting */}
      <Link
        href="/after-movie"
        className="group block rounded-2xl p-[1.5px] bg-ember shadow-[0_0_24px_rgba(29,111,224,0.25)] hover:shadow-[0_0_32px_rgba(125,211,252,0.4)] transition-shadow"
      >
        <div className="relative overflow-hidden rounded-[15px] bg-surface px-4 py-4 flex items-center gap-4">
          <div
            className="absolute -right-10 -top-10 w-40 h-40 rounded-full opacity-30 blur-2xl"
            style={{ background: "radial-gradient(circle, #1D6FE0, transparent 70%)" }}
          />
          <div className="relative shrink-0 w-11 h-11 rounded-xl bg-ember text-ink flex items-center justify-center">
            {icons.play}
          </div>
          <div className="relative flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-[15px]">Most Popular After Movie</span>
              <span className="text-[9.5px] font-bold tracking-widest uppercase bg-ember text-ink rounded-full px-2 py-0.5">
                Vote
              </span>
            </div>
            <div className="text-muted text-[12px] mt-0.5">Watch the entries &amp; like your favourite</div>
          </div>
          <div className="relative">
            <Arrow />
          </div>
        </div>
      </Link>
    </section>
  );
}
