import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import "../home.css";
import { motion } from "framer-motion";
import Aurora from '../components/aurora/aurora';  // Import Aurora

/* SVG illustrations */
import HeroSVG from "../assets/illustrations/undraw_preferences-popup_cru5.svg";
import SecureSVG from "../assets/illustrations/undraw_deep-thinker-avatar_6xg6.svg";
import PolicySVG from "../assets/illustrations/undraw_enter-password_1kl4.svg";
import Privacy from "../assets/illustrations/undraw_gdpr_g020.svg";


/* Inline UI icons */
function IconShield() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" className="icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path stroke="currentColor" strokeWidth="1.5" d="M12 3l7 3v5c0 5-3.5 9-7 10-3.5-1-7-5-7-10V6l7-3z"/>
      <path stroke="currentColor" strokeWidth="1.5" d="M9.5 12.5l1.8 1.8 3.7-3.7"/>
    </svg>
  );
}
function IconUpload() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" className="icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path stroke="currentColor" strokeWidth="1.5" d="M12 16V8"/>
      <path stroke="currentColor" strokeWidth="1.5" d="M8.5 11.5L12 8l3.5 3.5"/>
      <path stroke="currentColor" strokeWidth="1.5" d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2"/>
    </svg>
  );
}
function IconWand() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" className="icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path stroke="currentColor" strokeWidth="1.5" d="M4 20l7-7"/>
      <path stroke="currentColor" strokeWidth="1.5" d="M15 4l5 5-9 9-5-5 9-9z"/>
      <path stroke="currentColor" strokeWidth="1.5" d="M16 3v3M21 8h-3M18.5 4.5l-2 2"/>
    </svg>
  );
}
function IconDownload() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" className="icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path stroke="currentColor" strokeWidth="1.5" d="M12 8v8"/>
      <path stroke="currentColor" strokeWidth="1.5" d="M8.5 12.5L12 16l3.5-3.5"/>
      <path stroke="currentColor" strokeWidth="1.5" d="M4 20h16"/>
    </svg>
  );
}
function IconSparkles() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" className="icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path stroke="currentColor" strokeWidth="1.5" d="M12 4l2 4 4 2-4 2-2 4-2-4-4-2 4-2 2-4z"/>
      <path stroke="currentColor" strokeWidth="1.5" d="M18 14l1 2 2 1-2 1-1 2-1-2-2-1 2-1 1-2z"/>
    </svg>
  );
}


/* Motion variants */
const containerVariants = {
  hidden: { opacity: 1 },
  show: { opacity: 1, transition: { staggerChildren: 0.18, delayChildren: 0.05 } },
};
const cardVariants = {
  hidden: { opacity: 0, y: 28, scale: 0.98 },
  show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.6, ease: "easeOut" } },
};


/* Scroll to section with offset */
const onSeeHow = (e) => {
  e.preventDefault();
  const el = document.getElementById("how-it-works");
  if (!el) return;
  const offset = 60;
  let parent = el.parentElement;
  while (parent && parent !== document.body) {
    const style = getComputedStyle(parent);
    if (/(auto|scroll)/.test(style.overflowY)) break;
    parent = parent.parentElement;
  }
  if (parent && parent !== document.body) {
    const parentRect = parent.getBoundingClientRect();
    const elRect = el.getBoundingClientRect();
    const relativeTop = elRect.top - parentRect.top + parent.scrollTop;
    parent.scrollTo({ top: relativeTop - offset, behavior: "smooth" });
  } else {
    const y = el.getBoundingClientRect().top + window.pageYOffset - offset;
    window.scrollTo({ top: y, behavior: "smooth" });
  }
};


function Home() {
  // Pointer tracking only while Home is mounted
  useEffect(() => {
    const onMove = (e) => {
      document.documentElement.style.setProperty("--mx", e.clientX + "px");
      document.documentElement.style.setProperty("--my", e.clientY + "px");
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);


  return (
    <div className="home-wrap home-effects" data-home-effects>
      {/* Aurora WebGL Background */}
      <div style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        zIndex: 0,
        overflow: 'hidden',
        pointerEvents: 'none'
      }}>
        <Aurora />
      </div>

      {/* Main Content Wrapper */}
      <div style={{ position: 'relative', zIndex: 1 }}>
        {/* Hero */}
        <header className="hero-card">
          <div className="hero-grid">
            <div className="hero-content">
              <h1 className="brand-title">Secure Plus</h1>
              <p className="brand-tagline">Secured like never before</p>
              <p className="brand-sub">
                Blur sensitive details from images in seconds — upload, select, secure, and download with a clean, modern workflow.
              </p>
              <div className="hero-actions">
                <Link to="/dashboard" className="btn btn-primary">Get started</Link>
                <button className="btn btn-ghost" onClick={onSeeHow}>See how it works</button>
              </div>
            </div>
            <div className="hero-illustration">
              <img src={HeroSVG} alt="Privacy protection illustration" />
            </div>
          </div>
        </header>


        {/* Highlights: grid + motion */}
        <motion.section
          className="grid-3"
          variants={containerVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.3 }}
        >
          <motion.article className="glass-card" variants={cardVariants}>
            <div className="card-head">
              <IconShield />
              <h3>Privacy-first</h3>
            </div>
            <p className="muted">Choose exactly what to hide — names, addresses, IDs, and more — always in your control.</p>
            <img className="mini-illustration" src={Privacy} alt="Secure data illustration" />
          </motion.article>


          <motion.article className="glass-card" variants={cardVariants}>
            <div className="card-head">
              <IconWand />
              <h3>Effortless redaction</h3>
            </div>
            <p className="muted">Consistent, clean blur styling that keeps documents readable yet protected.</p>
            <img className="mini-illustration" src={PolicySVG} alt="Privacy policy illustration" />
          </motion.article>


          <motion.article className="glass-card" variants={cardVariants}>
            <div className="card-head">
              <IconSparkles />
              <h3>Share with confidence</h3>
            </div>
            <p className="muted">Export your redacted image and share it anywhere, worry‑free.</p>
            <img className="mini-illustration" src={SecureSVG} alt="Share confidently illustration" />
          </motion.article>
        </motion.section>


        {/* How it works — motion grid with stagger */}
        <motion.section
          id="how-it-works"
          className="steps"
          variants={containerVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.25 }}
        >
          <h2>How it works</h2>
          <div className="steps-grid">
            <motion.article className="step-card" variants={cardVariants}>
              <IconUpload />
              <h4>Upload</h4>
              <p className="muted">Select an image or document from the device.</p>
            </motion.article>
            <motion.article className="step-card" variants={cardVariants}>
              <IconShield />
              <h4>Select</h4>
              <p className="muted">Pick the fields to secure: name, email, Aadhaar, PAN, passport, and more.</p>
            </motion.article>
            <motion.article className="step-card" variants={cardVariants}>
              <IconWand />
              <h4>Secure</h4>
              <p className="muted">We apply precise blur to the chosen details instantly.</p>
            </motion.article>
            <motion.article className="step-card" variants={cardVariants}>
              <IconDownload />
              <h4>Download</h4>
              <p className="muted">Save your privacy‑ready image in one click.</p>
            </motion.article>
          </div>
        </motion.section>


        {/* CTA */}
        <section className="cta-band">
          <div className="cta-inner">
            <h3>Start securing images in seconds</h3>
            <p className="muted">Upload, select, and download — that's it.</p>
            <Link to="/dashboard" className="btn btn-primary">Go to Dashboard</Link>
          </div>
        </section>
      </div>
    </div>
  );
}


export default Home;
