"use client";

import { useState, useEffect } from "react";

const DELAYS = [
  300, 700, 800, 850, 900, 1000,
  1150, 1350, 1550, 1750, 1850, 1950, 2150, 2400,
];

/* ─── Logo mark ─── */
function LogoMark() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden>
      <rect x="1.75" y="1.75" width="16.5" height="16.5" rx="4" stroke="var(--color-mint)" strokeWidth="1.4" />
      <path d="M5.5 7.5h4M5.5 10.5h8M5.5 13.5h5.5" stroke="var(--color-mint)" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

/* ─── Terminal helpers ─── */
const fg  = (a: string) => ({ color: a });
const dim = { color: "rgba(216,212,206,0.22)" };
const mu  = { color: "rgba(216,212,206,0.42)" };

function TL({ children }: { children: React.ReactNode }) {
  return (
    <div className="block whitespace-pre" style={{ animation: "lineFade 0.18s ease both" }}>
      {children}
    </div>
  );
}

/* ─── CopyButton ─── */
function CopyButton({ text, "aria-label": ariaLabel }: { text: string; "aria-label"?: string }) {
  const [copied, setCopied] = useState(false);
  const handle = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <button
      onClick={handle}
      aria-label={ariaLabel ?? `Copy ${text}`}
      className="flex items-center justify-center rounded p-1 transition-all"
      style={{
        color: copied ? "var(--color-mint)" : "var(--color-text-3)",
        opacity: copied ? 1 : 0.55,
      }}
      onMouseEnter={e => { if (!copied) (e.currentTarget as HTMLElement).style.opacity = "1"; }}
      onMouseLeave={e => { if (!copied) (e.currentTarget as HTMLElement).style.opacity = "0.55"; }}
    >
      {copied ? (
        <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden>
          <path d="M2.5 8L6 11.5L13.5 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ) : (
        <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden>
          <path d="M5.5 5.5V3.5C5.5 2.948 5.948 2.5 6.5 2.5H12.5C13.052 2.5 13.5 2.948 13.5 3.5V9.5C13.5 10.052 13.052 10.5 12.5 10.5H10.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
          <rect x="2.5" y="5.5" width="8" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.3" />
        </svg>
      )}
    </button>
  );
}

/* ─── Terminal demo (animated balance view) ─── */
function TerminalDemo() {
  const [n, setN] = useState(0);
  useEffect(() => {
    const timers = DELAYS.map((d, i) => setTimeout(() => setN(i + 1), d));
    return () => timers.forEach(clearTimeout);
  }, []);
  const s = (i: number) => n >= i;
  const MINT = "var(--color-mint)";
  const AMB  = "var(--color-amber)";
  const ROSE = "var(--color-rose)";
  return (
    <div
      className="w-full overflow-hidden rounded-xl"
      style={{
        background: "#0C0C0B",
        border: "1px solid #1E1E1C",
        boxShadow: "0 24px 56px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.025)",
      }}
    >
      <div className="flex items-center gap-2 px-4 py-3" style={{ borderBottom: "1px solid #181816" }}>
        <span className="size-2.5 rounded-full" style={{ background: "#FF5F57", opacity: 0.65 }} />
        <span className="size-2.5 rounded-full" style={{ background: "#FEBC2E", opacity: 0.65 }} />
        <span className="size-2.5 rounded-full" style={{ background: "#28C840", opacity: 0.65 }} />
        <span className="flex-1 text-center text-[11px]" style={{ fontFamily: "var(--font-code)", color: "#363430" }}>
          grossbuh · balance
        </span>
      </div>
      <div className="min-h-[260px] p-6 text-[12.5px] leading-[1.9]" style={{ fontFamily: "var(--font-code)", color: "#D8D4CE" }}>
        {s(1)  && <TL><span style={fg(MINT)}>❯ </span>grossbuh balance</TL>}
        {s(2)  && <TL>&nbsp;</TL>}
        {s(3)  && <TL><span style={dim}>{"  ───────────────────────────────────────────"}</span></TL>}
        {s(4)  && <TL>{"  Wallet Balances"}<span style={mu}>{"          March 2026"}</span></TL>}
        {s(5)  && <TL><span style={dim}>{"  ───────────────────────────────────────────"}</span></TL>}
        {s(6)  && <TL>&nbsp;</TL>}
        {s(7)  && (
          <TL>
            {"  "}<span className="inline-block w-[88px]" style={fg(MINT)}>anthropic</span>
            <span className="inline-block w-[60px]">$18.16</span>
            <span style={dim}>{"████████░░░░░░░░░░░░"}</span>
            <span style={mu}>{"  49.1%"}</span>
          </TL>
        )}
        {s(8)  && (
          <TL>
            {"  "}<span className="inline-block w-[88px]" style={fg(AMB)}>openai</span>
            <span className="inline-block w-[60px]">$4.82</span>
            <span style={dim}>{"████░░░░░░░░░░░░░░░░"}</span>
            <span style={mu}>{"  24.1%"}</span>
          </TL>
        )}
        {s(9)  && (
          <TL>
            {"  "}<span className="inline-block w-[88px]" style={fg(ROSE)}>gemini</span>
            <span className="inline-block w-[60px]">$1.20</span>
            <span style={dim}>{"██░░░░░░░░░░░░░░░░░░"}</span>
            <span style={mu}>{"  6.0%"}</span>
          </TL>
        )}
        {s(10) && <TL>&nbsp;</TL>}
        {s(11) && <TL><span style={dim}>{"  ───────────────────────────────────────────"}</span></TL>}
        {s(12) && (
          <TL>
            {"  "}<span style={mu}>today</span>{"  "}
            <span style={fg(ROSE)}>-$0.12</span>
            {"  "}<span style={mu}>·</span>{"  "}
            <span style={mu}>month</span>{"  "}
            <span style={fg(ROSE)}>-$1.84</span>
          </TL>
        )}
        {s(13) && <TL>&nbsp;</TL>}
        {s(14) && (
          <TL>
            <span style={fg(MINT)}>❯ </span>
            <span
              className="inline-block align-middle"
              style={{
                width: 7, height: 13,
                background: "var(--color-mint)",
                animation: "blink 1s step-end infinite",
              }}
            />
          </TL>
        )}
      </div>
    </div>
  );
}

/* ─── Turn summary (appears after each session in OpenCode) ─── */
function TurnSummaryDemo() {
  return (
    <div
      className="overflow-hidden rounded-xl"
      style={{
        background: "#0C0C0B",
        border: "1px solid #1E1E1C",
        boxShadow: "0 8px 40px rgba(0,0,0,0.45), 0 0 0 1px rgba(255,255,255,0.02)",
      }}
    >
      <div className="flex items-center gap-2 px-4 py-3" style={{ borderBottom: "1px solid #181816" }}>
        <span className="size-2.5 rounded-full" style={{ background: "#FF5F57", opacity: 0.65 }} />
        <span className="size-2.5 rounded-full" style={{ background: "#FEBC2E", opacity: 0.65 }} />
        <span className="size-2.5 rounded-full" style={{ background: "#28C840", opacity: 0.65 }} />
        <span className="flex-1 text-center text-[11px]" style={{ fontFamily: "var(--font-code)", color: "#363430" }}>
          opencode · session
        </span>
      </div>
      <div className="p-5 text-[12.5px] leading-[1.85]" style={{ fontFamily: "var(--font-code)", color: "#D8D4CE" }}>
        <div style={{ color: "rgba(216,212,206,0.32)" }}>
          {"─── grossbuh · turn: "}
          <span style={{ color: "var(--color-rose)" }}>-$0.0032</span>
          {" (anthropic)"}
        </div>
        <div className="pl-4">
          {"today: "}
          <span style={{ color: "var(--color-rose)" }}>-$0.12</span>
          {"  ·  month: "}
          <span style={{ color: "var(--color-rose)" }}>-$1.84</span>
        </div>
        <div className="mt-1 pl-1">
          <span style={{ color: "var(--color-amber)" }}>{" ⚠  "}</span>
          <span style={{ color: "var(--color-mint)" }}>anthropic</span>
          {"   $18.16  "}
          <span style={{ color: "rgba(216,212,206,0.22)" }}>{"████████░░░░░░░░░░"}</span>
          {"  49.1%"}
        </div>
      </div>
    </div>
  );
}

/* ─── Data ─── */

const FEATURES = [
  {
    num: "01",
    title: "Real-time cost tracking",
    desc: "Every API call is measured the moment it completes. Cost, token count, and model — written to a local database immediately. Nothing is estimated or approximated.",
  },
  {
    num: "02",
    title: "All providers in one view",
    desc: "Anthropic, OpenAI, Gemini, Kimi in a single balance table after every session. No more switching between three dashboards to understand what you spent.",
  },
  {
    num: "03",
    title: "Local SQLite, nothing leaves",
    desc: "No account to create, no sync service, no analytics. The data lives in a file on your machine and you can query it however you want.",
  },
];

/* ─── Provider logo marks (SVG) ─── */
const PROVIDERS = [
  {
    name: "anthropic",
    icon: (
      <svg width="14" height="14" fill="currentColor" fillRule="evenodd" style={{ flex: "none" }} viewBox="0 0 24 24" aria-hidden>
        <path d="M13.827 3.52h3.603L24 20h-3.603l-6.57-16.48zm-7.258 0h3.767L16.906 20h-3.674l-1.343-3.461H5.017l-1.344 3.46H0L6.57 3.522zm4.132 9.959L8.453 7.687 6.205 13.48H10.7z" />
      </svg>
    ),
  },
  {
    name: "openai",
    icon: (
      <svg width="14" height="14" preserveAspectRatio="xMidYMid" viewBox="0 0 256 260" aria-hidden>
        <path fill="currentColor" d="M239.184 106.203a64.716 64.716 0 0 0-5.576-53.103C219.452 28.459 191 15.784 163.213 21.74A65.586 65.586 0 0 0 52.096 45.22a64.716 64.716 0 0 0-43.23 31.36c-14.31 24.602-11.061 55.634 8.033 76.74a64.665 64.665 0 0 0 5.525 53.102c14.174 24.65 42.644 37.324 70.446 31.36a64.72 64.72 0 0 0 48.754 21.744c28.481.025 53.714-18.361 62.414-45.481a64.767 64.767 0 0 0 43.229-31.36c14.137-24.558 10.875-55.423-8.083-76.483Zm-97.56 136.338a48.397 48.397 0 0 1-31.105-11.255l1.535-.87 51.67-29.825a8.595 8.595 0 0 0 4.247-7.367v-72.85l21.845 12.636c.218.111.37.32.409.563v60.367c-.056 26.818-21.783 48.545-48.601 48.601Zm-104.466-44.61a48.345 48.345 0 0 1-5.781-32.589l1.534.921 51.722 29.826a8.339 8.339 0 0 0 8.441 0l63.181-36.425v25.221a.87.87 0 0 1-.358.665l-52.335 30.184c-23.257 13.398-52.97 5.431-66.404-17.803ZM23.549 85.38a48.499 48.499 0 0 1 25.58-21.333v61.39a8.288 8.288 0 0 0 4.195 7.316l62.874 36.272-21.845 12.636a.819.819 0 0 1-.767 0L41.353 151.53c-23.211-13.454-31.171-43.144-17.804-66.405v.256Zm179.466 41.695-63.08-36.63L161.73 77.86a.819.819 0 0 1 .768 0l52.233 30.184a48.6 48.6 0 0 1-7.316 87.635v-61.391a8.544 8.544 0 0 0-4.4-7.213Zm21.742-32.69-1.535-.922-51.619-30.081a8.39 8.39 0 0 0-8.492 0L99.98 99.808V74.587a.716.716 0 0 1 .307-.665l52.233-30.133a48.652 48.652 0 0 1 72.236 50.391v.205ZM88.061 139.097l-21.845-12.585a.87.87 0 0 1-.41-.614V65.685a48.652 48.652 0 0 1 79.757-37.346l-1.535.87-51.67 29.825a8.595 8.595 0 0 0-4.246 7.367l-.051 72.697Zm11.868-25.58 28.138-16.217 28.188 16.218v32.434l-28.086 16.218-28.188-16.218-.052-32.434Z" />
      </svg>
    ),
  },
  {
    name: "gemini",
    icon: (
      <svg width="14" height="14" viewBox="0 0 296 298" fill="none" aria-hidden>
        <mask id="g__a" width="296" height="298" x="0" y="0" maskUnits="userSpaceOnUse" style={{ maskType: "alpha" }}>
          <path fill="#3186FF" d="M141.201 4.886c2.282-6.17 11.042-6.071 13.184.148l5.985 17.37a184.004 184.004 0 0 0 111.257 113.049l19.304 6.997c6.143 2.227 6.156 10.91.02 13.155l-19.35 7.082a184.001 184.001 0 0 0-109.495 109.385l-7.573 20.629c-2.241 6.105-10.869 6.121-13.133.025l-7.908-21.296a184 184 0 0 0-109.02-108.658l-19.698-7.239c-6.102-2.243-6.118-10.867-.025-13.132l20.083-7.467A183.998 183.998 0 0 0 133.291 26.28l7.91-21.394Z" />
        </mask>
        <g mask="url(#g__a)">
          <g filter="url(#g__b)"><ellipse cx="163" cy="149" fill="#3689FF" rx="196" ry="159" /></g>
          <g filter="url(#g__c)"><ellipse cx="33.5" cy="142.5" fill="#F6C013" rx="68.5" ry="72.5" /></g>
          <g filter="url(#g__d)"><ellipse cx="19.5" cy="148.5" fill="#F6C013" rx="68.5" ry="72.5" /></g>
          <g filter="url(#g__e)"><path fill="#FA4340" d="M194 10.5C172 82.5 65.5 134.333 22.5 135L144-66l50 76.5Z" /></g>
          <g filter="url(#g__f)"><path fill="#FA4340" d="M190.5-12.5C168.5 59.5 62 111.333 19 112L140.5-89l50 76.5Z" /></g>
          <g filter="url(#g__g)"><path fill="#14BB69" d="M194.5 279.5C172.5 207.5 66 155.667 23 155l121.5 201 50-76.5Z" /></g>
          <g filter="url(#g__h)"><path fill="#14BB69" d="M196.5 320.5C174.5 248.5 68 196.667 25 196l121.5 201 50-76.5Z" /></g>
        </g>
        <defs>
          <filter id="g__b" width="464" height="390" x="-69" y="-46" colorInterpolationFilters="sRGB" filterUnits="userSpaceOnUse"><feFlood floodOpacity="0" result="BackgroundImageFix" /><feBlend in="SourceGraphic" in2="BackgroundImageFix" result="shape" /><feGaussianBlur result="effect1_foregroundBlur_69_17998" stdDeviation="18" /></filter>
          <filter id="g__c" width="265" height="273" x="-99" y="6" colorInterpolationFilters="sRGB" filterUnits="userSpaceOnUse"><feFlood floodOpacity="0" result="BackgroundImageFix" /><feBlend in="SourceGraphic" in2="BackgroundImageFix" result="shape" /><feGaussianBlur result="effect1_foregroundBlur_69_17998" stdDeviation="32" /></filter>
          <filter id="g__d" width="265" height="273" x="-113" y="12" colorInterpolationFilters="sRGB" filterUnits="userSpaceOnUse"><feFlood floodOpacity="0" result="BackgroundImageFix" /><feBlend in="SourceGraphic" in2="BackgroundImageFix" result="shape" /><feGaussianBlur result="effect1_foregroundBlur_69_17998" stdDeviation="32" /></filter>
          <filter id="g__e" width="299.5" height="329" x="-41.5" y="-130" colorInterpolationFilters="sRGB" filterUnits="userSpaceOnUse"><feFlood floodOpacity="0" result="BackgroundImageFix" /><feBlend in="SourceGraphic" in2="BackgroundImageFix" result="shape" /><feGaussianBlur result="effect1_foregroundBlur_69_17998" stdDeviation="32" /></filter>
          <filter id="g__f" width="299.5" height="329" x="-45" y="-153" colorInterpolationFilters="sRGB" filterUnits="userSpaceOnUse"><feFlood floodOpacity="0" result="BackgroundImageFix" /><feBlend in="SourceGraphic" in2="BackgroundImageFix" result="shape" /><feGaussianBlur result="effect1_foregroundBlur_69_17998" stdDeviation="32" /></filter>
          <filter id="g__g" width="299.5" height="329" x="-41" y="91" colorInterpolationFilters="sRGB" filterUnits="userSpaceOnUse"><feFlood floodOpacity="0" result="BackgroundImageFix" /><feBlend in="SourceGraphic" in2="BackgroundImageFix" result="shape" /><feGaussianBlur result="effect1_foregroundBlur_69_17998" stdDeviation="32" /></filter>
          <filter id="g__h" width="299.5" height="329" x="-39" y="132" colorInterpolationFilters="sRGB" filterUnits="userSpaceOnUse"><feFlood floodOpacity="0" result="BackgroundImageFix" /><feBlend in="SourceGraphic" in2="BackgroundImageFix" result="shape" /><feGaussianBlur result="effect1_foregroundBlur_69_17998" stdDeviation="32" /></filter>
        </defs>
      </svg>
    ),
  },
  {
    name: "kimi",
    icon: (
      <svg width="14" height="14" viewBox="0 0 512 512" fillRule="evenodd" clipRule="evenodd" strokeLinejoin="round" strokeMiterlimit="2">
        <path d="M503 114.333v280c0 60.711-49.29 110-110 110H113c-60.711 0-110-49.289-110-110v-280c0-60.71 49.289-110 110-110h280c60.71 0 110 49.29 110 110z"/>
        <path d="M342.065 189.759c1.886-2.42 3.541-4.63 5.289-6.77.81-1.007.74-1.771-.046-2.824-7.58-9.965-8.298-21.028-3.935-32.254 3.275-8.448 10.52-12.406 19.373-13.25 5.52-.521 10.936.046 15.959 2.73 6.596 3.53 10.438 8.912 11.688 16.341.995 5.926.81 11.712-.868 17.452-2.974 10.161-10.277 15.427-20.287 16.758-8.31 1.11-16.734 1.25-25.113 1.817-.648.046-1.308 0-2.06 0z" fill="#027aff"/>
        <path d="M321.512 144.254h-50.064l-39.637 90.384h-56.036v-89.99H131v232.868h44.787v-98.103h78.973c13.598 0 26.015-7.927 31.744-20.252v118.355h44.787v-98.103c0-23.342-18.239-42.97-41.523-44.671v-.116h-24.593a45.577 45.577 0 0026.884-24.534l29.453-65.838z" fill="#fff"/>
      </svg>
    ),
  },
  {
    name: "groq",
    icon: (
      <svg width="14" height="14" viewBox="0 0 1024 1024" fill="none" aria-hidden>
        <path d="M395.479 633.828L735.91 381.105C752.599 368.715 776.454 373.548 784.406 392.792C826.26 494.285 807.561 616.253 724.288 699.996C641.016 783.739 525.151 802.104 419.247 760.277L303.556 814.143C469.49 928.202 670.987 899.995 796.901 773.282C896.776 672.843 927.708 535.937 898.785 412.476L899.047 412.739C857.105 231.37 909.358 158.874 1016.4 10.6326C1018.93 7.11771 1021.47 3.60279 1024 0L883.144 141.651V141.212L395.392 633.916" fill="currentColor" />
        <path d="M325.226 695.251C206.128 580.84 226.662 403.776 328.285 301.668C403.431 226.097 526.549 195.254 634.026 240.596L749.454 186.994C728.657 171.88 702.007 155.623 671.424 144.2C533.19 86.9942 367.693 115.465 255.323 228.382C147.234 337.081 113.244 504.215 171.613 646.833C215.216 753.423 143.739 828.818 71.7385 904.916C46.2237 931.893 20.6216 958.87 0 987.429L325.139 695.339" fill="currentColor" />
      </svg>
    ),
  },
];

const STEPS = [
  {
    num: "01",
    title: "Install",
    cmd: "bunx grossbuh setup",
    desc: "Detects your providers, creates the SQLite wallet, and registers the plugin in opencode.json.",
  },
  {
    num: "02",
    title: "Set a balance",
    cmd: "grossbuh add anthropic 20",
    desc: "Give each provider a starting budget. grossbuh deducts from it as you work and warns you when you're running low.",
  },
  {
    num: "03",
    title: "Use OpenCode normally",
    cmd: null,
    desc: "After each idle session, a turn summary appears inline — cost, daily total, monthly total. No manual steps.",
  },
];

/* ─── Page ─── */
export default function Home() {
  const [scrolled, setScrolled] = useState(false);
  const [hoveredFeature, setHoveredFeature] = useState<number | null>(null);

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 32);
    window.addEventListener("scroll", fn, { passive: true });
    return () => window.removeEventListener("scroll", fn);
  }, []);

  const border = "1px solid var(--color-border)";

  return (
    <>
      <style>{`
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(14px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes lineFade {
          from { opacity: 0; transform: translateY(2px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes blink {
          0%, 100% { opacity: 1; }
          50%       { opacity: 0; }
        }
        @media (prefers-reduced-motion: reduce) {
          *, *::before, *::after {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: 0.01ms !important;
          }
        }
      `}</style>

      <div style={{ background: "var(--color-bg)", color: "var(--color-text)", minHeight: "100vh" }}>

        {/* Grain overlay */}
        <div
          className="pointer-events-none fixed inset-0 z-50"
          aria-hidden
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='4' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='300' height='300' filter='url(%23n)'/%3E%3C/svg%3E")`,
            opacity: 0.028,
          }}
        />

        {/* Ambient mint glow */}
        <div
          className="pointer-events-none fixed inset-x-0 top-0 h-[640px]"
          aria-hidden
          style={{
            background: "radial-gradient(ellipse 70% 420px at 50% -80px, rgba(109,184,150,0.07), transparent)",
          }}
        />

        {/* ── SINGLE CONTENT CONTAINER ── */}
        <div className="relative mx-auto max-w-[1120px]">

        {/* ── NAV ── */}
        <nav
          className="sticky top-0 z-40 flex items-center justify-between px-6 py-3.5 transition-all duration-300"
          style={{
            background: scrolled ? "rgba(18,18,17,0.92)" : "transparent",
            backdropFilter: scrolled ? "blur(16px)" : "none",
            borderBottom: scrolled ? border : "1px solid transparent",
          }}
        >
          <a href="#" className="flex items-center gap-2.5 select-none">
            <LogoMark />
            <span className="flex items-baseline gap-0 leading-none" style={{ fontFamily: "var(--font-display)", fontStyle: "italic", fontSize: 19, fontWeight: 400, color: "var(--color-text)", letterSpacing: "-0.02em", lineHeight: 1 }}>
              grossbuh
              {/* <em style={{ fontFamily: "var(--font-display)", fontStyle: "italic", fontSize: 19, fontWeight: 400, color: "var(--color-text)", letterSpacing: "-0.02em", lineHeight: 1 }}>
                
              </em> */}
            </span>
          </a>
          <div className="flex items-center gap-5">
            <a href="#features" className="hidden text-[13px] transition-colors hover:text-[var(--color-text)] md:block" style={{ color: "var(--color-text-2)", fontFamily: "var(--font-body)" }}>
              Features
            </a>
            <a href="#how" className="hidden text-[13px] transition-colors hover:text-[var(--color-text)] md:block" style={{ color: "var(--color-text-2)", fontFamily: "var(--font-body)" }}>
              How it works
            </a>
            <a
              href="https://github.com/kapishdima/grossbuh"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 rounded-md border px-3.5 py-1.5 text-[13px] transition-colors hover:border-[var(--color-mint)] hover:text-[var(--color-mint)]"
              style={{ fontFamily: "var(--font-body)", borderColor: "var(--color-border)", color: "var(--color-text-2)" }}
            >
              GitHub
              <svg width="11" height="11" viewBox="0 0 12 12" fill="none" aria-hidden>
                <path d="M2.5 9.5L9.5 2.5M9.5 2.5H5M9.5 2.5V7" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </a>
          </div>
        </nav>

        {/* ── HERO (split layout) ── */}
        <section className="relative px-6 pt-14 pb-[80px]">
          <div className="flex flex-col items-start gap-16 lg:flex-row lg:items-center lg:gap-16">

            {/* Left: copy */}
            <div
              className="flex-1 min-w-0"
              style={{ animation: "slideUp 0.75s cubic-bezier(0.16,1,0.3,1) both" }}
            >
              

              {/* headline */}
              <h1
                style={{
                  fontFamily: "var(--font-display)",
                  fontSize: "clamp(40px, 5vw, 68px)",
                  fontWeight: 400,
                  lineHeight: 1.06,
                  letterSpacing: "-0.022em",
                  color: "var(--color-text)",
                  textWrap: "balance",
                }}
              >
                See exactly what
                <br />
                your AI{" "}
                <em style={{ fontStyle: "italic", color: "var(--color-mint)" }}>costs.</em>
              </h1>

              {/* subtitle */}
              <p
                className="mt-6 mb-10 max-w-[400px]"
                style={{
                  fontFamily: "var(--font-body)",
                  fontSize: 16,
                  color: "var(--color-text-2)",
                  lineHeight: 1.75,
                  textWrap: "pretty",
                }}
              >
                Tracks API spend across every provider and surfaces it in your
                terminal after each session. No dashboards, no manual tracking.
              </p>

              {/* install command */}
              <div
                id="install"
                className="inline-flex items-center gap-2.5 rounded-lg px-4 py-2.5"
                style={{
                  background: "#0D0D0C",
                  border: "1px solid #202020",
                  scrollMarginTop: "6rem",
                }}
              >
                <span style={{ fontFamily: "var(--font-code)", fontSize: 12, color: "var(--color-mint)", userSelect: "none" }}>$</span>
                <span style={{ fontFamily: "var(--font-code)", fontSize: 12, color: "#C8C4BE", letterSpacing: "0.01em" }}>
                  bunx grossbuh setup
                </span>
                <span style={{ width: 1, height: 12, background: "#282826", flexShrink: 0 }} aria-hidden />
                <CopyButton text="bunx grossbuh setup" aria-label="Copy install command" />
              </div>

              {/* Provider strip */}
              <div className="mt-7 flex flex-wrap items-center gap-x-4 gap-y-2">
                <span
                  style={{
                    fontFamily: "var(--font-code)",
                    fontSize: 10,
                    letterSpacing: "0.1em",
                    textTransform: "uppercase",
                    color: "var(--color-text-3)",
                  }}
                >
                  works with
                </span>
                <span aria-hidden style={{ width: 1, height: 10, background: "var(--color-border)", flexShrink: 0 }} />
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
                  {PROVIDERS.map(({ name, icon }) => (
                    <span
                      key={name}
                      className="flex items-center gap-1.5 transition-colors"
                      style={{
                        fontFamily: "var(--font-code)",
                        fontSize: 11,
                        color: "rgba(216,212,206,0.38)",
                        letterSpacing: "0.01em",
                        cursor: "default",
                      }}
                      onMouseEnter={e => ((e.currentTarget as HTMLElement).style.color = "rgba(216,212,206,0.8)")}
                      onMouseLeave={e => ((e.currentTarget as HTMLElement).style.color = "rgba(216,212,206,0.38)")}
                    >
                      {icon}
                      {name}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: terminal animation */}
            <div
              className="w-full lg:w-[500px] lg:shrink-0"
              style={{ animation: "slideUp 0.75s 0.1s cubic-bezier(0.16,1,0.3,1) both" }}
            >
              <TerminalDemo />
            </div>
          </div>
        </section>

        {/* ── STATS STRIP ── */}
        <div style={{ borderTop: border, borderBottom: border }}>
          <div className="grid grid-cols-1 sm:grid-cols-3">
            {[
              { n: "−$0.003", label: "per turn, on average" },
              { n: "0 bytes", label: "sent outside your machine" },
              { n: "< 5 min", label: "to get fully running" },
            ].map(({ n, label }, i) => (
              <div
                key={label}
                className="px-10 py-14"
                style={{ borderRight: i < 2 ? border : undefined }}
              >
                <div
                  style={{
                    fontFamily: "var(--font-display)",
                    fontSize: "clamp(30px, 4vw, 46px)",
                    fontWeight: 400,
                    letterSpacing: "-0.025em",
                    color: "var(--color-text)",
                  }}
                >
                  {n}
                </div>
                <div className="mt-2 text-[13px]" style={{ fontFamily: "var(--font-body)", color: "var(--color-text-3)" }}>
                  {label}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── FEATURES ── */}
        <section id="features" className="px-6 py-[100px]">
          <p
            className="mb-14"
            style={{
              fontFamily: "var(--font-code)",
              fontSize: 11,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: "var(--color-text-3)",
            }}
          >
            What it does
          </p>

          <div>
            {FEATURES.map(({ num, title, desc }, i) => (
              <div
                key={num}
                className="relative cursor-default"
                style={{
                  borderTop: border,
                  ...(i === FEATURES.length - 1 ? { borderBottom: border } : {}),
                  background: hoveredFeature === i ? "rgba(109,184,150,0.028)" : "transparent",
                  transition: "background 0.25s ease",
                }}
                onMouseEnter={() => setHoveredFeature(i)}
                onMouseLeave={() => setHoveredFeature(null)}
              >
                {/* Hover left accent */}
                <div
                  aria-hidden
                  style={{
                    position: "absolute",
                    left: 0,
                    top: 0,
                    bottom: 0,
                    width: 2,
                    background: "var(--color-mint)",
                    opacity: hoveredFeature === i ? 0.6 : 0,
                    transition: "opacity 0.25s ease",
                  }}
                />

                <div
                  className="grid py-10 pl-5"
                  style={{
                    gridTemplateColumns: "2.5rem 1fr",
                    gap: "0 2.5rem",
                  }}
                >
                  {/* Number */}
                  <span
                    className="pt-1 select-none"
                    style={{
                      fontFamily: "var(--font-code)",
                      fontSize: 10,
                      color: hoveredFeature === i ? "var(--color-mint)" : "var(--color-text-3)",
                      letterSpacing: "0.05em",
                      transition: "color 0.25s ease",
                    }}
                  >
                    {num}
                  </span>

                  {/* Content: two-col on desktop */}
                  <div className="flex flex-col gap-3 lg:flex-row lg:gap-16">
                    <h3
                      style={{
                        fontFamily: "var(--font-display)",
                        fontStyle: "italic",
                        fontSize: "clamp(22px, 2.2vw, 30px)",
                        fontWeight: 400,
                        lineHeight: 1.15,
                        letterSpacing: "-0.015em",
                        color: hoveredFeature === i ? "var(--color-mint)" : "var(--color-text)",
                        transition: "color 0.25s ease",
                        flexShrink: 0,
                        width: "clamp(200px, 28%, 320px)",
                        textWrap: "balance",
                      }}
                    >
                      {title}
                    </h3>
                    <p
                      style={{
                        fontFamily: "var(--font-body)",
                        fontSize: 14,
                        color: "var(--color-text-2)",
                        lineHeight: 1.8,
                        paddingTop: 4,
                      }}
                    >
                      {desc}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ── AFTER EACH SESSION ── */}
        <div style={{ borderTop: border }}>
          <div className="px-6 py-[100px]">
            <div className="flex flex-col items-start gap-16 lg:flex-row lg:items-center lg:gap-20">

              {/* Left: explanation */}
              <div className="flex-1 min-w-0">
                <p
                  className="mb-6"
                  style={{
                    fontFamily: "var(--font-code)",
                    fontSize: 11,
                    letterSpacing: "0.14em",
                    textTransform: "uppercase",
                    color: "var(--color-text-3)",
                  }}
                >
                  After every session
                </p>
                <h2
                  className="mb-5"
                  style={{
                    fontFamily: "var(--font-display)",
                    fontSize: "clamp(30px, 4vw, 52px)",
                    fontWeight: 400,
                    letterSpacing: "-0.02em",
                    lineHeight: 1.08,
                    color: "var(--color-text)",
                    textWrap: "balance",
                  }}
                >
                  Your costs,{" "}
                  <em style={{ fontStyle: "italic", color: "var(--color-mint)" }}>inline.</em>
                </h2>
                <p
                  style={{
                    fontFamily: "var(--font-body)",
                    fontSize: 15,
                    color: "var(--color-text-2)",
                    lineHeight: 1.75,
                    maxWidth: 380,
                    textWrap: "pretty",
                  }}
                >
                  When a session goes idle, a summary is injected directly into
                  the OpenCode chat — turn cost, daily total, monthly total,
                  and provider balances. Zero extra commands.
                </p>
              </div>

              {/* Right: turn summary terminal */}
              <div className="w-full lg:w-[480px] lg:shrink-0">
                <TurnSummaryDemo />
              </div>
            </div>
          </div>
        </div>

        {/* ── HOW IT WORKS ── */}
        <section
          id="how"
          className="px-6 py-[100px]"
          style={{ borderTop: border }}
        >
          <div>
            <h2
              className="mb-16"
              style={{
                fontFamily: "var(--font-display)",
                fontStyle: "italic",
                fontSize: "clamp(28px, 3.5vw, 44px)",
                fontWeight: 400,
                letterSpacing: "-0.018em",
                lineHeight: 1.1,
                color: "var(--color-text)",
              }}
            >
              Getting started
            </h2>
            <div className="flex flex-col">
              {STEPS.map(({ num, title, cmd, desc }, i) => (
                <div
                  key={num}
                  className="grid gap-8 py-10 lg:gap-14"
                  style={{
                    gridTemplateColumns: "40px 1fr",
                    borderTop: border,
                  }}
                >
                  <span className="pt-1" style={{ fontFamily: "var(--font-code)", fontSize: 11, color: "var(--color-text-3)" }}>
                    {num}
                  </span>
                  <div>
                    <h3
                      className="mb-3"
                      style={{
                        fontFamily: "var(--font-display)",
                        fontSize: 24,
                        fontWeight: 400,
                        color: "var(--color-text)",
                        lineHeight: 1.25,
                      }}
                    >
                      {title}
                    </h3>
                    <p className="mb-5" style={{ fontFamily: "var(--font-body)", fontSize: 15, color: "var(--color-text-2)", lineHeight: 1.75 }}>
                      {desc}
                    </p>
                    {cmd && (
                      <code
                        className="inline-block rounded-lg px-4 py-2.5"
                        style={{
                          fontFamily: "var(--font-code)",
                          fontSize: 12,
                          background: "#0D0D0C",
                          border: "1px solid #202020",
                          color: "var(--color-mint)",
                        }}
                      >
                        $ {cmd}
                      </code>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── CTA ── */}
        <div style={{ borderTop: border }}>
          <section className="px-6 py-[100px]">
            <h2
              className="mb-5"
              style={{
                fontFamily: "var(--font-display)",
                fontSize: "clamp(38px, 6vw, 72px)",
                fontWeight: 400,
                letterSpacing: "-0.022em",
                lineHeight: 1.05,
                color: "var(--color-text)",
              }}
            >
              One command.
              <br />
              <em style={{ fontStyle: "italic", color: "var(--color-mint)" }}>
                Everything tracked.
              </em>
            </h2>
            <p
              className="mb-10 max-w-[420px]"
              style={{ fontFamily: "var(--font-body)", fontSize: 16, color: "var(--color-text-2)", lineHeight: 1.7 }}
            >
              Open source. No telemetry. Runs entirely on your machine.
            </p>
            <div className="flex flex-wrap gap-3">
              <a
                href="https://github.com/kapishdima/grossbuh"
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-lg border px-5 py-2.5 text-[14px] transition-colors hover:border-[var(--color-mint)] hover:text-[var(--color-mint)]"
                style={{ fontFamily: "var(--font-body)", fontWeight: 500, borderColor: "var(--color-text-2)", color: "var(--color-text)" }}
              >
                View on GitHub
              </a>
              <a
                href="https://www.npmjs.com/package/grossbuh"
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-lg border px-5 py-2.5 text-[14px] transition-colors hover:border-[var(--color-text-2)]"
                style={{ fontFamily: "var(--font-body)", fontWeight: 500, borderColor: "var(--color-border)", color: "var(--color-text-2)" }}
              >
                npm package
              </a>
            </div>
          </section>
        </div>

        {/* ── FOOTER ── */}
        <footer className="flex items-center justify-between px-6 py-6" style={{ borderTop: border }}>
          <span style={{ fontFamily: "var(--font-code)", fontSize: 12, color: "var(--color-text-3)" }}>
            grossbuh ·{" "}
            <a href="https://github.com/kapishdima" className="transition-colors hover:text-[var(--color-text-2)]">
              kapishdima
            </a>
          </span>
          <div className="flex gap-5">
            {[
              { label: "GitHub", href: "https://github.com/kapishdima/grossbuh" },
              { label: "npm", href: "https://www.npmjs.com/package/grossbuh" },
            ].map(({ label, href }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-[var(--color-text-2)]"
                style={{ fontFamily: "var(--font-code)", fontSize: 12, color: "var(--color-text-3)" }}
              >
                {label}
              </a>
            ))}
          </div>
        </footer>

        </div>{/* end single content container */}

      </div>
    </>
  );
}
