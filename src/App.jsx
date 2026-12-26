import { useCallback, useEffect, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Github,
  Linkedin,
  Mail,
  Moon,
  Sun,
  X,
  Zap,
} from 'lucide-react';
import IslandScene from './components/IslandScene.jsx';
import ProjectModal from './components/ProjectModal.jsx';
import {
  CERTIFICATIONS,
  CORE_SKILLS,
  EDUCATION,
  JOURNEY,
  PROFILE,
  PROJECT_CATEGORIES,
  PROJECT_STACK,
  PROJECTS,
} from './data/profile.js';

const SECTIONS = [
  { id: 'home', label: 'Home' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'journey', label: 'Journey' },
  { id: 'certs', label: 'Certs' },
  { id: 'contact', label: 'Contact' },
];

export default function App() {
  const [section, setSection] = useState('home');
  const [theme, setTheme] = useState('day');
  const [lowPower, setLowPower] = useState(false);
  const [webglFallback, setWebglFallback] = useState(false);
  const [category, setCategory] = useState('ALL');
  const [selectedProject, setSelectedProject] = useState(null);
  const [selectedCert, setSelectedCert] = useState(null);
  const [copied, setCopied] = useState(false);
  const [dropReplayKey, setDropReplayKey] = useState(0);
  const [toast, setToast] = useState('');

  const showToast = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2400);
  }, []);

  const handleAirDropClick = useCallback(() => {
    setSection('projects');
    showToast('SUPPLY DROP OPENED → PROJECTS');
  }, [showToast]);

  const handleCrateClick = useCallback((target, label) => {
    setSection(target);
    showToast(`${label} → ${target.toUpperCase()}`);
  }, [showToast]);

  const curIdx = SECTIONS.findIndex((s) => s.id === section);

  const goPrev = useCallback(() => {
    setSection((cur) => {
      const i = SECTIONS.findIndex((s) => s.id === cur);
      return i > 0 ? SECTIONS[i - 1].id : cur;
    });
  }, []);

  const goNext = useCallback(() => {
    setSection((cur) => {
      const i = SECTIONS.findIndex((s) => s.id === cur);
      return i < SECTIONS.length - 1 ? SECTIONS[i + 1].id : cur;
    });
  }, []);

  const handleFallback = useCallback(() => {
    setWebglFallback(true);
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (selectedProject || selectedCert) {
        if (e.key === 'Escape') {
          setSelectedProject(null);
          setSelectedCert(null);
        }
        return;
      }
      if (e.key === 'ArrowRight') goNext();
      if (e.key === 'ArrowLeft') goPrev();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [goNext, goPrev, selectedProject, selectedCert]);

  const filteredProjects =
    category === 'ALL'
      ? PROJECTS
      : PROJECTS.filter((p) => p.category === category);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${PROFILE.email}`;
    }
  };

  return (
    <div className={`app-shell ${theme === 'sunset' ? 'sunset' : ''}`}>
      {!webglFallback && (
        <IslandScene
          section={section}
          theme={theme}
          lowPower={lowPower}
          onFallback={handleFallback}
          onAirDropClick={handleAirDropClick}
          onCrateClick={handleCrateClick}
          dropReplayKey={dropReplayKey}
        />
      )}
      <div className="read-scrim" aria-hidden="true" />

      {/* Subtle status chip */}
      <button
        type="button"
        className="perf-hint"
        onClick={() => setLowPower((v) => !v)}
        title="Toggle ultra-light mode for maximum battery & FPS on older laptops"
      >
        <span className="perf-dot" style={{ background: lowPower ? '#fbbf24' : '#4ade80' }} />
        <Zap size={12} />
        {lowPower ? 'ECO FPS · SAFE ZONE' : 'ERANGEL 3D · SMOOTH FPS'}
      </button>

      {/* Top-right pill actions */}
      <div className="top-controls" aria-label="Quick links">
        <button
          type="button"
          className="top-icon-btn"
          title="Replay Air Drop Parachute"
          aria-label="Replay air drop parachute"
          onClick={() => {
            setDropReplayKey((k) => k + 1);
            showToast('INCOMING SUPPLY DROP!');
          }}
        >
          <Zap size={15} />
        </button>
        <button
          type="button"
          className="top-icon-btn"
          aria-label={`Switch to ${theme === 'day' ? 'sunset' : 'daylight'} lighting`}
          onClick={() => setTheme((t) => (t === 'day' ? 'sunset' : 'day'))}
          title={theme === 'day' ? 'Golden Sunset' : 'Coastal Daylight'}
        >
          {theme === 'day' ? <Moon size={15} /> : <Sun size={15} />}
        </button>
        <a
          href={PROFILE.github}
          target="_blank"
          rel="noreferrer"
          className="top-icon-btn"
          aria-label="GitHub"
        >
          <Github size={15} />
        </a>
        <a
          href={`mailto:${PROFILE.email}`}
          className="top-icon-btn"
          aria-label="Email"
        >
          <Mail size={15} />
        </a>
        <a
          href={PROFILE.linkedin}
          target="_blank"
          rel="noreferrer"
          className="top-pill-cta"
        >
          <Linkedin size={14} /> LinkedIn
        </a>
      </div>

      {/* Stage overlay content synced to current island */}
      <main className="stage-overlay">
        {section === 'home' && (
          <section className="home-hero">
            <p className="hero-eyebrow">
              SAFE ZONE &middot; SJEC MANGALURU &middot; CSE &rsquo;29 &middot; GDG TECH TEAM
            </p>
            <h1 className="hero-serif">
              Adithya
              <em>A Shetty</em>
            </h1>
            <div className="hero-rule" />
            <p className="hero-copy">
              I&rsquo;m an intermediate student at SJEC Mangaluru learning to build real
              projects and use AI properly — not claiming to be an expert yet.
            </p>
            <button
              type="button"
              className="hero-btn-cream"
              onClick={() => setSection('projects')}
            >
              See my work <ArrowRight size={16} />
            </button>
            <p className="hero-footnote">
              IDEASPARK 2026 Winner / C &middot; C++ &middot; Java &middot; Python &middot; HTML &middot; CSS
            </p>
          </section>
        )}

        {section === 'skills' && (
          <section className="island-panel">
            <span className="panel-eyebrow">Skills &middot; Honest Stack</span>
            <h2 className="panel-title">Core vs. AI-Assisted</h2>
            <p className="panel-sub">
              Clear split between what I write directly and the tools used while shipping
              hackathon and learning builds with AI.
            </p>

            <div className="skill-group">
              <div className="skill-group-head">Core Foundations (Write Directly)</div>
              <div className="chip-wrap">
                {CORE_SKILLS.map((s) => (
                  <span className="chip core" key={s.name}>
                    {s.name}
                  </span>
                ))}
              </div>
            </div>

            <div className="skill-group">
              <div className="skill-group-head">Project Stack (AI-Assisted Workflows)</div>
              <div className="chip-wrap">
                {PROJECT_STACK.map((s) => (
                  <span className="chip" key={s.name}>
                    {s.name}
                  </span>
                ))}
              </div>
            </div>
          </section>
        )}

        {section === 'projects' && (
          <section className="island-panel wide">
            <span className="panel-eyebrow">Projects &middot; Selected Work</span>
            <h2 className="panel-title">Projects &amp; Experiments</h2>
            <p className="panel-sub">
              Intermediate builds using AI responsibly — ProofAnchor is actively in progress.
            </p>

            <div className="filter-pills" role="tablist" aria-label="Filter projects">
              {PROJECT_CATEGORIES.map((item) => (
                <button
                  key={item}
                  type="button"
                  role="tab"
                  aria-selected={category === item}
                  className={`filter-pill ${category === item ? 'active' : ''}`}
                  onClick={() => setCategory(item)}
                >
                  {item}
                </button>
              ))}
            </div>

            <div className="mini-project-list">
              {filteredProjects.map((p) => (
                <article className="mini-project-card" key={p.id}>
                  <div className="mini-project-top">
                    <h3 className="mini-project-title">{p.title}</h3>
                    {p.status && <span className="wip-badge">{p.status}</span>}
                  </div>
                  <p className="mini-project-desc">{p.tagline}</p>
                  <div className="mini-project-foot">
                    <span className="mini-mode">{p.buildMode}</span>
                    <div className="mini-links">
                      <button
                        type="button"
                        className="mini-link"
                        onClick={() => setSelectedProject(p)}
                      >
                        Details
                      </button>
                      <a
                        href={p.githubUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="mini-link"
                      >
                        GitHub <ArrowUpRight size={12} />
                      </a>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {section === 'journey' && (
          <section className="island-panel wide">
            <span className="panel-eyebrow">Journey &middot; Roles &amp; Wins</span>
            <h2 className="panel-title">Journey &amp; Highlights</h2>
            <div className="journey-list">
              {JOURNEY.map((j) => (
                <article
                  key={j.title}
                  className={`journey-card ${j.featured ? 'gold' : ''}`}
                >
                  <div className="journey-meta">
                    <span>{j.tag}</span>
                    <span>{j.date}</span>
                  </div>
                  <h3>{j.title}</h3>
                  <div className="journey-org">{j.org}</div>
                  <p className="journey-detail">{j.detail}</p>
                </article>
              ))}
            </div>
          </section>
        )}

        {section === 'certs' && (
          <section className="island-panel wide">
            <span className="panel-eyebrow">Academics &amp; Certs</span>
            <h2 className="panel-title">Education &amp; Certs</h2>
            <p className="panel-sub">
              GDG on Campus SJEC Tech Team &middot; Nucleus SJEC Member &middot; 1,019 LinkedIn Followers
            </p>

            <div className="skill-group">
              <div className="skill-group-head">Education</div>
              <div className="edu-grid">
                {EDUCATION.map((e) => (
                  <div className="edu-card" key={e.degree}>
                    <strong>{e.degree}</strong>
                    <span>{e.school}</span>
                    <small>
                      {e.period} &middot; {e.score}
                    </small>
                  </div>
                ))}
              </div>
            </div>

            <div className="skill-group">
              <div className="skill-group-head">Certifications &amp; Workshops</div>
              <div className="cert-grid">
                {CERTIFICATIONS.map((c) => (
                  <div className="cert-item" key={c.title}>
                    <Award size={14} style={{ color: '#fde68a', marginBottom: 4 }} />
                    <strong>{c.title}</strong>
                    <span>{c.issuer}</span>
                    {c.image && (
                      <button
                        type="button"
                        className="mini-link"
                        style={{ marginTop: 6 }}
                        onClick={() => setSelectedCert(c)}
                      >
                        View Certificate <ArrowUpRight size={11} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {section === 'contact' && (
          <section className="island-panel">
            <span className="panel-eyebrow">Contact &middot; Say Hello</span>
            <h2 className="panel-title">Let&rsquo;s build &amp; learn together</h2>
            <p className="panel-sub">
              Open to internships, hackathon teams, GDG collaborations, and learning
              from experienced builders. Spoken languages: {PROFILE.languages.join(' · ')}.
            </p>

            <div className="contact-btns">
              <a href={`mailto:${PROFILE.email}`} className="contact-pill primary">
                <Mail size={15} /> Email Me
              </a>
              <button
                type="button"
                className="contact-pill"
                onClick={handleCopyEmail}
              >
                {copied ? <Check size={15} /> : <Copy size={15} />}
                {copied ? 'Copied!' : PROFILE.email}
              </button>
              <a
                href={PROFILE.linkedin}
                target="_blank"
                rel="noreferrer"
                className="contact-pill"
              >
                <Linkedin size={15} /> LinkedIn
              </a>
              <a
                href={PROFILE.github}
                target="_blank"
                rel="noreferrer"
                className="contact-pill"
              >
                <Github size={15} /> GitHub
              </a>
            </div>
          </section>
        )}
      </main>

      <div className="home-hud-strip" aria-label="Status overview">
        <div className="hud-chip">
          <small>ROLE</small>
          <strong>GDG SJEC</strong>
        </div>
        <div className="hud-chip amber">
          <small>WIN</small>
          <strong>IDEASPARK ’26</strong>
        </div>
        <div className="hud-chip">
          <small>NETWORK</small>
          <strong>1,019</strong>
        </div>
      </div>

      {/* Tactical Erangel Mini-Map Radar (pure CSS/SVG — zero GPU cost!) */}
      <div className="minimap-hud" aria-label="Erangel mini-map radar">
        <svg viewBox="0 0 110 110" className="minimap-svg">
          <defs>
            <radialGradient id="zoneFade" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#1b434f" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#0f252e" stopOpacity="0.95" />
            </radialGradient>
          </defs>
          <rect width="110" height="110" fill="url(#zoneFade)" rx="10" />
          <line x1="55" y1="0" x2="55" y2="110" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
          <line x1="0" y1="55" x2="110" y2="55" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
          {/* Blue Zone circle */}
          <circle cx="55" cy="55" r="46" fill="none" stroke="#38bdf8" strokeWidth="1.4" strokeDasharray="4 3" opacity="0.8" />
          {/* Island contour */}
          <ellipse cx="55" cy="55" rx="22" ry="20" fill="#556b38" stroke="#bda97d" strokeWidth="2.4" />
          {/* Shack */}
          <rect x="49" y="48" width="11" height="9" fill="#d1d5db" rx="1" />
          {/* Lighthouse dot */}
          <circle cx="80" cy="48" r="3.5" fill="#f59e0b" />
          {/* Pier */}
          <rect x="53" y="72" width="5" height="12" fill="#b9966f" />
          {/* Air Drop blinking red flare marker */}
          <circle cx="64" cy="46" r="4" fill="#ef4444" className="radar-pulse" />
          {/* Active section indicator arrow */}
          <circle cx="55" cy="84" r="3" fill="#22c55e" />
        </svg>
        <div className="minimap-label">ERANGEL · {section.toUpperCase()}</div>
      </div>

      {toast && (
        <div className="hud-toast" role="status">
          {toast}
        </div>
      )}

      <div className="drag-hint">CLICK ANY LOOT CRATE OR ADITHYA &middot; DRAG &middot; SCROLL</div>

      {/* Bottom frosted pill navigation */}
      <nav className="bottom-dock" aria-label="Island navigation">
        <button
          type="button"
          className="dock-item"
          disabled={curIdx <= 0}
          onClick={goPrev}
        >
          <ChevronLeft size={14} /> Previous
        </button>

        {SECTIONS.map((s) => (
          <button
            key={s.id}
            type="button"
            className={`dock-item ${section === s.id ? 'active' : ''}`}
            onClick={() => setSection(s.id)}
          >
            {s.label}
          </button>
        ))}

        <button
          type="button"
          className="dock-item"
          disabled={curIdx >= SECTIONS.length - 1}
          onClick={goNext}
        >
          Next <ChevronRight size={14} />
        </button>
      </nav>

      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />

      {selectedCert && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={selectedCert.title}
          onClick={() => setSelectedCert(null)}
        >
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <div className="modal-topbar">
              <span className="panel-eyebrow">{selectedCert.issuer}</span>
              <button
                type="button"
                className="top-icon-btn"
                onClick={() => setSelectedCert(null)}
                aria-label="Close certificate"
              >
                <X size={16} />
              </button>
            </div>
            <h3 className="modal-title">{selectedCert.title}</h3>
            <img
              src={selectedCert.image}
              alt={`${selectedCert.title} certificate`}
              className="cert-preview-img"
            />
          </div>
        </div>
      )}
    </div>
  );
}
