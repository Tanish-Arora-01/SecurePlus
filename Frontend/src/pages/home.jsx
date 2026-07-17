import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useInView, useScroll, useSpring, useTransform } from 'framer-motion';
import '../home.css';
import { PolarisHeroDemo } from '../components/ui/polaris-hero';

/* ── Constellation data ── */
const privacyStars = [
  { word: 'Encrypted', x: '16%', y: '32%' },
  { word: 'Private', x: '29%', y: '20%' },
  { word: 'Redacted', x: '44%', y: '31%' },
  { word: 'Detects', x: '58%', y: '18%' },
  { word: 'No storage', x: '72%', y: '33%' },
  { word: 'Offline', x: '61%', y: '55%' },
  { word: 'Polaris', x: '85%', y: '20%' },
];

const pipeline = ['Upload', 'Secure scan', 'Detection', 'Redaction'];

const sentences = [
  'We never store your documents.',
  'The scanner finds personal information.',
  'Export clean documents instantly.',
];

/* ── Privacy Constellation (Parallax Star Network) ── */
function PrivacyHorizon() {
  const sectionRef = useRef(null);
  const containerRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end end'] });
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 52, damping: 25, mass: 1.1 });

  const pathDraw = useTransform(smoothProgress, [0, 0.34], [0, 1]);
  const earthScale = useTransform(smoothProgress, [0, 0.24, 0.58, 0.84, 1], [4.5, 3.15, 1.02, 0.78, 0.62]);
  const earthY = useTransform(smoothProgress, [0, 0.24, 0.58, 0.84, 1], [0, -80, -250, -420, -600]);
  const earthOpacity = useTransform(smoothProgress, [0, 0.12, 0.32, 0.84, 1], [0.58, 0.86, 1, 1, 0.58]);
  const skyY = useTransform(smoothProgress, [0, 0.34, 0.68, 1], [0, -220, -500, -650]);
  const skyOpacity = useTransform(smoothProgress, [0, 0.48, 0.72, 1], [1, 1, 0.62, 0]);
  const copyY = useTransform(smoothProgress, [0, 0.36, 0.7, 1], [0, -120, -420, -580]);
  const copyOpacity = useTransform(smoothProgress, [0, 0.48, 0.72, 1], [1, 1, 0.72, 0]);
  const constellationY = useTransform(smoothProgress, [0, 0.38, 0.72, 1], [0, -100, -300, -480]);
  const constellationOpacity = useTransform(smoothProgress, [0, 0.52, 0.76, 1], [1, 1, 0.68, 0]);

  const mouseX = useSpring(0, { stiffness: 40, damping: 20 });
  const mouseY = useSpring(0, { stiffness: 40, damping: 20 });

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (!containerRef.current) return;
      const { left, top, width, height } = containerRef.current.getBoundingClientRect();
      const x = (e.clientX - (left + width / 2)) / (width / 2);
      const y = (e.clientY - (top + height / 2)) / (height / 2);
      mouseX.set(x);
      mouseY.set(y);
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [mouseX, mouseY]);

  const groupX = useTransform(mouseX, [-1, 1], [-25, 25]);
  const groupY = useTransform(mouseY, [-1, 1], [-25, 25]);

  return (
    <section ref={sectionRef} className="privacy-section" aria-labelledby="privacy-title">
      <div className="privacy-sticky" ref={containerRef}>
        <motion.div className="privacy-starfield" style={{ y: skyY, opacity: skyOpacity }} aria-hidden="true" />
        <motion.div className="privacy-sky-copy" style={{ y: copyY, opacity: copyOpacity }}>
          <div className="privacy-eyebrow"><span className="eyebrow-dot" /> Privacy, mapped <span className="eyebrow-line" /></div>
          <h2 id="privacy-title">Nothing leaves<br /><em>your orbit.</em></h2>
          <p>Polaris detects and redacts sensitive information while your document stays private.</p>
        </motion.div>

        <div className="privacy-visual-shell">
          <motion.div className="earth-horizon" style={{ scale: earthScale, y: earthY, opacity: earthOpacity }} aria-hidden="true">
            <div className="earth-globe" />
          </motion.div>

          <div className="privacy-visual-header">
            <span className="visual-kicker">POLARIS / SECURITY MODEL</span>
            <span className="privacy-live"><i /> Protection active</span>
          </div>

          <motion.div className="constellation parallax-group" style={{ x: groupX, y: constellationY, opacity: constellationOpacity }} aria-label="Privacy principles arranged as a constellation">
            <div className="constellation-orbit constellation-orbit-one" aria-hidden="true" />
            <div className="constellation-orbit constellation-orbit-two" aria-hidden="true" />
            <svg className="constellation-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              <path className="constellation-track-bg" d="M16 32 L29 20 L44 31 L58 18 L72 33 L85 20 M44 31 L61 55 L72 33" />
              <motion.path
                className="constellation-track-draw"
                d="M16 32 L29 20 L44 31 L58 18 L72 33 L85 20 M44 31 L61 55 L72 33"
                style={{ pathLength: pathDraw }}
              />
            </svg>

            {privacyStars.map((star, index) => {
              const starOpacity = useTransform(scrollYProgress, [0, 0.1], [0.8, 1]);
              const starScale = useTransform(scrollYProgress, [0, 0.1], [0.85, 1]);

              const floatY = {
                y: ["-6px", "6px", "-6px"],
                transition: { duration: 4 + Math.random() * 2, repeat: Infinity, ease: "easeInOut", delay: index * 0.3 }
              };

              return (
                <motion.div
                  key={star.word}
                  className="star-node-wrapper"
                  style={{ left: star.x, top: star.y, opacity: starOpacity }}
                >
                  <motion.div className="star-node-float" animate={floatY}>
                    <motion.div className={`star-node ${star.word === 'Polaris' ? 'polaris-star' : ''}`} style={{ scale: starScale }}>
                      <div className="star-core" />
                      <div className="star-halo" />
                    </motion.div>
                    <div className="star-label"><span>{star.word}</span><small>0{index + 1}</small></div>
                  </motion.div>
                </motion.div>
              );
            })}
          </motion.div>

        </div>
      </div>
    </section>
  );
}

/* ── Story Timeline — merged text + horizontal pipeline ── */
function StoryTimeline() {
  const sectionRef = useRef(null);
  const isInView = useInView(sectionRef, { amount: 0.08 });
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end end'] });

  // Smooth spring for the horizontal pipeline bar
  const pipelineProgress = useSpring(
    useTransform(scrollYProgress, [0.05, 0.92], [0, 1]),
    { stiffness: 120, damping: 30, mass: 0.6 }
  );

  // Sentence reveal — smooth fade in/out through scroll
  const sentenceMotion = [
    {
      opacity: useTransform(scrollYProgress, [0, 0.06, 0.26, 0.3], [0, 1, 1, 0]),
      y: useTransform(scrollYProgress, [0, 0.06, 0.3], [40, 0, -40]),
    },
    {
      opacity: useTransform(scrollYProgress, [0.3, 0.36, 0.56, 0.6], [0, 1, 1, 0]),
      y: useTransform(scrollYProgress, [0.3, 0.36, 0.6], [40, 0, -40]),
    },
    {
      opacity: useTransform(scrollYProgress, [0.6, 0.66, 0.86, 0.92], [0, 1, 1, 0]),
      y: useTransform(scrollYProgress, [0.6, 0.66, 0.92], [40, 0, -40]),
    },
  ];

  // Pipeline node opacities — each lights up as scroll passes
  const nodeOpacities = [
    useTransform(scrollYProgress, [0, 0.12], [0.25, 1]),
    useTransform(scrollYProgress, [0.25, 0.4], [0.25, 1]),
    useTransform(scrollYProgress, [0.5, 0.65], [0.25, 1]),
    useTransform(scrollYProgress, [0.75, 0.9], [0.25, 1]),
  ];

  return (
    <section ref={sectionRef} className="story-section" aria-labelledby="story-title">
      <motion.div className="story-stage" animate={{ opacity: isInView ? 1 : 0 }} transition={{ duration: 0.3 }}>
        <span id="story-title" className="sr-only">How Polaris works</span>

        {/* Sticky centered text */}
        <div className="story-text-area">
          {sentences.map((sentence, index) => (
            <motion.p key={sentence} style={sentenceMotion[index]}>{sentence}</motion.p>
          ))}
        </div>

        {/* Horizontal pipeline at the bottom */}
        <div className="story-pipeline" aria-label="Polaris security pipeline">
          <div className="story-pipeline-track">
            <motion.div className="story-pipeline-fill" style={{ scaleX: pipelineProgress }} />
          </div>
          {pipeline.map((stage, index) => (
            <motion.div className="story-pipeline-node" key={stage} style={{ opacity: nodeOpacities[index] }}>
              <span className="story-pipeline-dot"><span /></span>
              <span className="story-pipeline-number">0{index + 1}</span>
              <span className="story-pipeline-label">{stage}</span>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </section>
  );
}

/* ── Protected Document (ending CTA) ── */
function ProtectedDocument() {
  const ref = useRef(null);
  const rotateX = useSpring(0, { stiffness: 160, damping: 20 });
  const rotateY = useSpring(0, { stiffness: 160, damping: 20 });

  const handlePointerMove = (event) => {
    const bounds = ref.current?.getBoundingClientRect();
    if (!bounds) return;
    rotateY.set(((event.clientX - bounds.left) / bounds.width - 0.5) * 12);
    rotateX.set(((event.clientY - bounds.top) / bounds.height - 0.5) * -12);
  };

  return (
    <section className="ending-section" aria-labelledby="ending-title">
      <div className="ending-copy">
        <h2 id="ending-title">Ready when<br /><em>you are.</em></h2>
      </div>
      <motion.div ref={ref} className="ending-document-wrap" style={{ rotateX, rotateY }} onPointerMove={handlePointerMove} onPointerLeave={() => { rotateX.set(0); rotateY.set(0); }}>
        <div className="ending-document">
          <div className="ending-document-top"><span><i /> POLARIS PDF</span><span>01 / 01</span></div>
          <div className="ending-document-title"><span>PERSONNEL RECORD</span><strong>Confidential brief</strong></div>
          <div className="ending-document-rule" />
          <div className="ending-lines"><span /><span /><span /><span /><span /><span /></div>
          <div className="ending-document-foot"><span>Protected</span><b>✓</b></div>
        </div>
        <span className="ending-glow" />
      </motion.div>
      <Link to="/dashboard" className="ending-link">Protect a document <span>↗</span></Link>
    </section>
  );
}

/* ── Home ── */
function Home() {
  useEffect(() => {
    const onMove = (event) => {
      document.documentElement.style.setProperty('--parallax-x', `${((event.clientX / window.innerWidth) - 0.5) * -18}px`);
      document.documentElement.style.setProperty('--parallax-y', `${((event.clientY / window.innerHeight) - 0.5) * -12}px`);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  return (
    <main className="home-wrap home-effects">
      <div className="space-backdrop" aria-hidden="true">
        <div className="space-glow space-glow-one" />
        <div className="space-glow space-glow-two" />
        <div className="space-stars space-stars-one" />
        <div className="space-stars space-stars-two" />
      </div>
      <div className="home-content">
        <PolarisHeroDemo />
        <PrivacyHorizon />
        <StoryTimeline />
        <ProtectedDocument />
      </div>
    </main>
  );
}

export default Home;
