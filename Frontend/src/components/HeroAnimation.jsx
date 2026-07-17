import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './HeroAnimation.css';

gsap.registerPlugin(ScrollTrigger);

const sensitiveFields = [
  { id: 'name', label: 'Name', value: 'Aarav Sharma' },
  { id: 'email', label: 'Email', value: 'aarav.sharma@example.in' },
  { id: 'phone', label: 'Phone', value: '+91 98765 43210' },
  { id: 'address', label: 'Address', value: 'Sector 42, Cyber City, Gurugram' },
  { id: 'salary', label: 'Salary', value: '₹15,50,000' },
  { id: 'aadhaar', label: 'Aadhaar', value: '1234-5678-9012' },
  { id: 'project', label: 'Project', value: 'Project Agni' },
];

const storySteps = ['Upload', 'Detect', 'Redact'];

function SensitiveField({ field }) {
  return (
    <div className="sensitive-field" data-field={field.id}>
      <span className="field-label">{field.label}</span>
      <span className="field-value-wrap">
        <span className="field-value">{field.value}</span>
        <span className="redaction-bar" aria-hidden="true" />
        <span className="confirmation-spark" aria-hidden="true">✦</span>
      </span>
    </div>
  );
}

function DocumentContent() {
  return (
    <div className="document-inner">
      <div className="document-topline"><span className="document-type"><span className="document-dot" /> Polaris PDF</span><span className="document-page">01 / 01</span></div>
      <div className="document-heading"><div><span className="document-kicker">Personnel record</span><h3>Confidential brief</h3></div><span className="confidential-stamp">CONFIDENTIAL</span></div>
      <div className="document-rule" />
      <div className="document-fields">{sensitiveFields.map((field) => <SensitiveField key={field.id} field={field} />)}</div>
      <div className="document-footer"><span>Internal use only</span><span className="document-footer-line" /><span>polaris.app</span></div>
    </div>
  );
}

export default function HeroAnimation() {
  const storyRef = useRef(null);
  const stageRef = useRef(null);
  const cardRef = useRef(null);
  const floatRef = useRef(null);

  useEffect(() => {
    const story = storyRef.current;
    const stage = stageRef.current;
    const card = cardRef.current;
    const float = floatRef.current;
    if (!story || !stage || !card || !float) return undefined;

    const fields = Array.from(story.querySelectorAll('.sensitive-field'));
    const steps = Array.from(story.querySelectorAll('.story-progress-item'));
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let cleanupPointerListeners = () => { };

    const context = gsap.context(() => {
      const scanLine = story.querySelector('.scan-line');
      const support = story.querySelector('.story-support');
      const centerOffset = window.innerWidth < 900 ? 0 : -Math.min(window.innerWidth * 0.2, 280);

      const setInitialState = () => {
        gsap.set(float, { x: 0, y: 0, opacity: 1 });
        gsap.set(card, { '--scroll-scale': 1, '--scroll-rotate': '-7deg', '--scroll-y': '0px', '--scroll-z': '0px' });
        gsap.set(scanLine, { autoAlpha: 0, top: '0%' });
        gsap.set(support, { autoAlpha: 0, y: 8 });
        gsap.set(steps, { opacity: .28, color: 'rgba(148,163,184,.62)' });
        gsap.set(steps[0], { opacity: 1, color: '#dbeafe' });
        fields.forEach((field) => {
          gsap.set(field.querySelector('.field-value'), { opacity: 1, scaleX: 1 });
          gsap.set(field.querySelector('.redaction-bar'), { opacity: 0, scaleX: .08 });
          gsap.set(field.querySelector('.confirmation-spark'), { opacity: 0, scale: .35 });
          gsap.set(field, { '--field-border': 'rgba(100,116,139,.14)', '--field-bg': 'rgba(255,255,255,.46)', '--field-shadow': 'none' });
        });
      };

      const moveX = gsap.quickTo(card, '--mouse-x', { duration: .65, ease: 'power3.out' });
      const moveY = gsap.quickTo(card, '--mouse-y', { duration: .65, ease: 'power3.out' });
      const handlePointerMove = (event) => {
        const bounds = stage.getBoundingClientRect();
        const x = (event.clientX - bounds.left) / bounds.width - .5;
        const y = (event.clientY - bounds.top) / bounds.height - .5;
        moveX(`${-y * 4}deg`);
        moveY(`${x * 5}deg`);
      };
      const resetTilt = () => { moveX('0deg'); moveY('0deg'); };
      setInitialState();
      stage.addEventListener('pointermove', handlePointerMove, { passive: true });
      stage.addEventListener('pointerleave', resetTilt, { passive: true });

      const idle = prefersReducedMotion ? null : gsap.to(card, { '--idle-y': '9px', '--idle-rotate': '.5deg', duration: 4.6, ease: 'sine.inOut', repeat: -1, yoyo: true });

      if (prefersReducedMotion) {
        gsap.set(float, { x: 0 });
        gsap.set(card, { '--scroll-scale': 1, '--scroll-rotate': 0 });
        fields.forEach((field) => { gsap.set(field.querySelector('.field-value'), { opacity: 0 }); gsap.set(field.querySelector('.redaction-bar'), { opacity: 1, scaleX: 1 }); });
        gsap.set(support, { autoAlpha: 1, y: 0 });
        gsap.set(steps, { opacity: .28 });
        gsap.set(steps[2], { opacity: 1, color: '#dbeafe' });
      } else {
        const timeline = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: story,
            start: 'top top',
            end: 'bottom bottom',
            pin: stage,
            pinSpacing: false,
            scrub: 0.5,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });

        const setStep = (index, position) => {
          timeline
            .to(steps, { opacity: .28, color: 'rgba(148,163,184,.62)', duration: .14 }, position)
            .to(steps[index], { opacity: 1, color: '#dbeafe', duration: .14 }, position);
        };

        // Phase 1: Upload — float card slowly to center over ~3 screen-heights
        timeline
          .to(float, { x: centerOffset, duration: 1.8, ease: 'power2.inOut' }, 0)
          .to(card, { '--scroll-rotate': '-1.2deg', '--scroll-z': '28px', duration: 1.8, ease: 'power2.inOut' }, 0);

        // Left vertical timeline appears AFTER card is centered
        timeline.to(support, { autoAlpha: 1, y: 0, duration: .4, ease: 'power2.out' }, 2.0);
        setStep(0, 2.0);

        // Phase 2: Detect — scan line sweeps down AND highlights fields as it passes
        const scanStart = 2.8;
        const scanDuration = 2.8;
        const scanEnd = scanStart + scanDuration;

        // Scan line sweeps top to bottom
        timeline
          .to(scanLine, { autoAlpha: 1, duration: .2 }, scanStart)
          .to(scanLine, { top: '100%', duration: scanDuration, ease: 'power1.inOut' }, scanStart);

        setStep(1, scanStart - 0.05);

        // Fields highlight progressively as scan line passes their vertical position
        const fieldCount = fields.length;
        fields.forEach((field, index) => {
          const fieldTime = scanStart + (scanDuration * (index + 0.3)) / fieldCount;
          timeline.to(field, {
            '--field-border': 'rgba(96,165,250,.98)',
            '--field-bg': 'rgba(59,130,246,.14)',
            '--field-shadow': '0 0 0 3px rgba(96,165,250,.08), 0 0 22px rgba(59,130,246,.22)',
            duration: .22,
          }, fieldTime);
        });

        // Fade scan line out at end of sweep
        timeline.to(scanLine, { autoAlpha: 0, duration: .25 }, scanEnd - 0.1);

        // Phase 3: Redact — redact each field one by one
        const redactStart = scanEnd + 0.5;
        setStep(2, redactStart - 0.05);

        const redaction = gsap.timeline();
        fields.forEach((field) => {
          const value = field.querySelector('.field-value');
          const bar = field.querySelector('.redaction-bar');
          const spark = field.querySelector('.confirmation-spark');
          redaction
            .to(value, { scaleX: .94, duration: .35, ease: 'power2.in' }, 0)
            .to(value, { opacity: 0, duration: .35 }, 0.35)
            .to(bar, { opacity: 1, scaleX: 1, duration: .6, ease: 'power2.out' }, 0.35)
            .to(spark, { opacity: 1, scale: 1, duration: .3 }, 0.35)
            .to(spark, { opacity: 0, scale: 1.75, duration: .45 }, 0.65)
            .to(field, {
              '--field-border': 'rgba(100,116,139,.14)',
              '--field-bg': 'rgba(255,255,255,.46)',
              '--field-shadow': 'none',
              duration: .4,
            }, 0.35);
        });
        timeline.add(redaction, redactStart);

        // Final: adjust card tilt
        const finalTime = redactStart + 0.6;
        timeline
          .to(card, { '--scroll-rotate': '1deg', '--scroll-y': '-10px', duration: .6, ease: 'power2.out' }, finalTime);
      }

      cleanupPointerListeners = () => { idle?.kill(); stage.removeEventListener('pointermove', handlePointerMove); stage.removeEventListener('pointerleave', resetTilt); };
    }, story);
    return () => { cleanupPointerListeners(); context.revert(); };
  }, []);

  return (
    <section ref={storyRef} id="how-it-works" className="hero-animation" aria-label="Polaris document redaction story">
      <div ref={stageRef} className="hero-animation-stage">
        <div className="story-aura" aria-hidden="true" />
        <div className="stage-orbit stage-orbit-one" aria-hidden="true" />
        <div className="stage-orbit stage-orbit-two" aria-hidden="true" />
        <div className="story-support"><div className="story-progress" aria-label="Document protection progress">{storySteps.map((step, index) => <div className="story-progress-item" key={step}><span className="story-progress-marker" /><span className="story-progress-number">0{index + 1}</span><span>{step}</span></div>)}</div></div>
        <div ref={floatRef} className="document-float">
          <div className="document-depth document-depth-back" aria-hidden="true" />
          <div className="document-depth document-depth-mid" aria-hidden="true" />
          <div ref={cardRef} className="document-card"><div className="document-glass-edge" /><div className="scan-line" aria-hidden="true"><span /></div><DocumentContent /></div>
        </div>
      </div>
    </section>
  );
}
