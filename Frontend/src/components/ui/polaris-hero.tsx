import { useRef } from "react"
import type { ReactNode } from "react"
import { useGSAP } from "@gsap/react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import {
  ArrowDown,
  Check,
  FileText,
  LockKeyhole,
  ShieldCheck,
} from "lucide-react"
import { cn } from "@/lib/utils"

gsap.registerPlugin(ScrollTrigger, useGSAP)

type PolarisHeroProps = {
  className?: string
  eyebrow?: string
  heading?: ReactNode
}

const piiFields = [
  { label: "Name", value: "Mr XYZ", key: "name" },
  { label: "Aadhaar", value: "1234-5678-9012", key: "aadhaar" },
  { label: "Salary", value: "₹12,00,000", key: "salary" },
]

function PiiField({ label, value, fieldKey }: { label: string; value: string; fieldKey: string }) {
  return (
    <div className="relative flex items-center justify-between border-b border-slate-900/10 py-3 last:border-b-0" data-pii={fieldKey}>
      <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-slate-500">{label}</span>
      <span className="relative overflow-hidden text-right font-mono text-[12px] font-semibold tracking-tight text-slate-900">
        <span data-value>{value}</span>
        <span aria-hidden="true" className="absolute inset-y-0 left-0 w-full origin-left scale-x-0 bg-black" data-bar />
      </span>
    </div>
  )
}

export function PolarisHero({
  className,
  eyebrow = "Private document protection",
  heading = (
    <>
      Protect what matters.
      <br />
      <span className="text-slate-400">Automatically.</span>
    </>
  ),
}: PolarisHeroProps) {
  const scope = useRef<HTMLDivElement>(null)
  const rootRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const copyRef = useRef<HTMLDivElement>(null)
  const darkBaseRef = useRef<HTMLDivElement>(null)
  const bluePanelRef = useRef<HTMLDivElement>(null)
  const pdfRef = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const root = rootRef.current
      const stage = stageRef.current
      const copy = copyRef.current
      const darkBase = darkBaseRef.current
      const bluePanel = bluePanelRef.current
      const pdf = pdfRef.current
      if (!root || !stage || !copy || !darkBase || !bluePanel || !pdf) return

      const fields = Array.from(pdf.querySelectorAll<HTMLElement>("[data-pii]"))
      const scanLine = pdf.querySelector<HTMLElement>("[data-scan-line]")
      const centerLabel = pdf.querySelector<HTMLElement>("[data-center-label]")
      const status = pdf.querySelector<HTMLElement>("[data-status]")

      gsap.set(copy, { opacity: 1, y: 0, scale: 1, filter: "blur(0px)" })
      gsap.set(darkBase, { opacity: 1 })
      gsap.set(bluePanel, { yPercent: 100, scale: 0.84, transformOrigin: "50% 100%", borderRadius: "32px 32px 0 0" })
      gsap.set(pdf, { xPercent: -50, yPercent: -50, y: () => window.innerHeight * 0.44, rotate: -5, scale: 0.82, opacity: 0 })
      gsap.set(scanLine, { opacity: 0, y: -8 })
      gsap.set(centerLabel, { opacity: 0, y: 8 })
      gsap.set(status, { opacity: 0, y: 8 })

      fields.forEach((field) => {
        gsap.set(field.querySelector("[data-value]"), { opacity: 1 })
        gsap.set(field.querySelector("[data-bar]"), { scaleX: 0 })
      })

      const timeline = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: "bottom bottom",
          pin: stage,
          scrub: 0.85,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      })

      // Phase 1: the headline enlarges and blurs before the blue scene arrives.
      timeline.to(copy, { opacity: 0, y: -70, scale: 1.24, filter: "blur(14px)", duration: 0.4, ease: "power2.in" }, 0)
      timeline.to(bluePanel, { yPercent: 0, scale: 1, duration: 0.58, ease: "power3.inOut" }, 0.3)
      timeline.to(bluePanel, { borderRadius: "0px", duration: 0.32, ease: "power2.out" }, 0.78)

      // Phase 2: the PDF rises into the center once the blue field is established.
      timeline.to(pdf, { opacity: 1, y: 0, rotate: 0, scale: 1, duration: 0.55, ease: "power3.out" }, 0.72)
      timeline.to(centerLabel, { opacity: 1, y: 0, duration: 0.22 }, 1.18)
      timeline.to(scanLine, { opacity: 1, y: 0, duration: 0.16 }, 1.38)

      // Phase 3: redact the sensitive values in the requested order.
      fields.forEach((field, index) => {
        const value = field.querySelector<HTMLElement>("[data-value]")
        const bar = field.querySelector<HTMLElement>("[data-bar]")
        const position = 1.52 + index * 0.3
        timeline.to(scanLine, { y: 30 + index * 31, duration: 0.18 }, position)
        timeline.to(value, { opacity: 0, duration: 0.12 }, position + 0.07)
        timeline.to(bar, { scaleX: 1, duration: 0.3, ease: "power3.out" }, position + 0.07)
      })
      timeline.to(scanLine, { opacity: 0, duration: 0.16 }, 2.5)
      timeline.to(status, { opacity: 1, y: 0, duration: 0.25 }, 2.62)

      // Phase 4: the blue scene lifts away, revealing the existing site below it.
      timeline.to(pdf, { opacity: 0, y: () => -window.innerHeight * 0.62, duration: 0.4, ease: "power3.in" }, 2.92)
      timeline.to(bluePanel, { yPercent: -110, duration: 0.62, ease: "power3.inOut" }, 2.92)
      timeline.to(darkBase, { opacity: 0, duration: 0.5, ease: "power2.out" }, 2.92)
      // useGSAP scopes this timeline and reverts it on unmount/hot reload.
    },
    { scope },
  )

  return (
    <section
      ref={rootRef}
      id="how-it-works"
      className={cn("relative isolate h-[430vh] overflow-hidden bg-transparent text-white", className)}
      aria-label="Polaris document protection sequence"
    >
      <div ref={scope} className="relative h-full">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-25 [background-image:linear-gradient(rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.05)_1px,transparent_1px)] [background-size:76px_76px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.06] [background-image:radial-gradient(rgba(255,255,255,0.75)_0.5px,transparent_0.5px)] [background-size:5px_5px]"
        />

        <div ref={stageRef} className="relative h-screen min-h-[640px] overflow-hidden px-6 py-24 sm:px-10 lg:px-[7vw]">
          <div ref={darkBaseRef} className="absolute inset-0 z-0 bg-[#030303]" aria-hidden="true" />
          <div ref={copyRef} className="relative z-10 flex h-full items-center justify-center text-center">
            <div className="w-full max-w-[1180px]">
              <div className="mb-7 flex items-center justify-center gap-3 font-mono text-[10px] font-semibold uppercase tracking-[0.24em] text-slate-500">
                <LockKeyhole className="h-3.5 w-3.5 text-slate-600" aria-hidden="true" />
                <span>{eyebrow}</span>
              </div>
              <h1 className="polaris-hero-display text-[clamp(5rem,13vw,13.5rem)] font-bold leading-[0.78] tracking-[-0.1em] text-slate-100">
                {heading}
              </h1>
            </div>
          </div>

          <div className="pointer-events-none absolute bottom-8 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-2 font-mono text-[9px] uppercase tracking-[0.2em] text-slate-600">
            <span>Scroll to inspect</span>
            <ArrowDown className="h-3.5 w-3.5" />
          </div>

          <div
            ref={bluePanelRef}
            className="absolute inset-0 z-20 overflow-hidden bg-[#10275f] [background:linear-gradient(180deg,#2348a4_0%,#10275f_44%,#091638_100%)]"
          >
            <div className="absolute inset-0 opacity-20 [background-image:linear-gradient(rgba(255,255,255,0.08)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.08)_1px,transparent_1px)] [background-size:90px_90px]" />
            <div className="absolute left-1/2 top-8 -translate-x-1/2 font-mono text-[9px] uppercase tracking-[0.25em] text-blue-100/45">Polaris / secure redaction sequence</div>

            <div ref={pdfRef} className="absolute left-1/2 top-1/2 z-10 w-[min(82vw,430px)] [transform-style:preserve-3d]">
              <div className="absolute inset-[9px_-12px_-13px_9px] -z-20 rounded-[2px] border border-slate-400/50 bg-slate-700 shadow-2xl [transform:translateZ(-24px)_rotate(2deg)]" />
              <div className="absolute inset-[5px_-6px_-7px_5px] -z-10 rounded-[2px] border border-slate-300/70 bg-slate-300 shadow-xl [transform:translateZ(-12px)_rotate(1deg)]" />

              <article className="relative overflow-hidden rounded-[2px] border border-white/80 bg-slate-100 text-slate-900 shadow-[24px_34px_70px_rgba(0,0,0,0.48)]">
                <div className="absolute inset-0 bg-[linear-gradient(110deg,rgba(255,255,255,0.8),transparent_34%,rgba(15,23,42,0.04))]" />
                <div className="relative p-6 sm:p-8">
                  <div className="flex items-center justify-between border-b border-slate-900/15 pb-4 font-mono text-[9px] font-bold uppercase tracking-[0.18em] text-slate-500">
                    <span className="inline-flex items-center gap-2"><FileText className="h-3.5 w-3.5" /> Polaris PDF</span>
                    <span>01 / 01</span>
                  </div>

                  <div className="mt-10 flex items-start justify-between gap-4">
                    <div>
                      <span className="font-mono text-[9px] font-bold uppercase tracking-[0.2em] text-slate-500">Personnel record</span>
                      <h2 className="mt-2 text-2xl font-black tracking-[-0.06em] text-slate-950 sm:text-4xl">Confidential brief</h2>
                    </div>
                    <span className="rotate-[-6deg] border border-red-700/50 px-2 py-1 font-mono text-[8px] font-bold tracking-[0.16em] text-red-700">CONFIDENTIAL</span>
                  </div>

                  <div className="relative mt-8 border-y border-slate-900/15 py-1">
                    {piiFields.map((field) => <PiiField key={field.key} label={field.label} value={field.value} fieldKey={field.key} />)}
                    <span data-scan-line className="pointer-events-none absolute left-0 right-0 top-0 h-px bg-black opacity-0" />
                  </div>

                  <div className="mt-7 flex items-center justify-between border-t border-slate-900/10 pt-4 font-mono text-[9px] uppercase tracking-[0.16em] text-slate-500">
                    <span>Internal use only</span>
                    <span>polaris.app</span>
                  </div>
                  <div data-center-label className="mt-5 flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.17em] text-slate-500">
                    <ShieldCheck className="h-4 w-4 text-slate-700" /> Centered for inspection
                  </div>
                  <div data-status className="mt-4 flex items-center gap-2 border-t border-emerald-900/15 pt-4 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-emerald-800">
                    <span className="grid h-5 w-5 place-items-center rounded-full bg-emerald-900 text-white"><Check className="h-3 w-3" /></span>
                    Sensitive data protected
                  </div>
                </div>
              </article>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export function PolarisHeroDemo() {
  return <PolarisHero />
}

export default PolarisHero
