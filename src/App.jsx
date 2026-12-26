import { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  Award,
  Check,
  Copy,
  Github,
  Linkedin,
  Mail,
  Menu,
  X,
} from 'lucide-react';
import CustomCursor from './components/CustomCursor.jsx';
import ProjectModal from './components/ProjectModal.jsx';
import {
  ABOUT_TABS,
  CERTIFICATIONS,
  CORE_SKILLS,
  EDUCATION,
  JOURNEY,
  MARQUEE_ITEMS,
  PROFILE,
  PROJECT_CATEGORIES,
  PROJECT_STACK,
  PROJECTS,
  STATS,
  TERMINAL_LINES,
} from './data/profile.js';

export default function App() {
  const [category, setCategory] = useState('ALL');
  const [selectedProject, setSelectedProject] = useState(null);
  const [selectedCert, setSelectedCert] = useState(null);
  const [aboutTab, setAboutTab] = useState('builder');
  const [copied, setCopied] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [visibleLines, setVisibleLines] = useState(1);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 20);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(1, y / max) : 0);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!selectedCert) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setSelectedCert(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedCert]);

  useEffect(() => {
    if (visibleLines >= TERMINAL_LINES.length) return;
    const id = setTimeout(() => setVisibleLines((n) => n + 1), 650);
    return () => clearTimeout(id);
  }, [visibleLines]);

  const filteredProjects =
    category === 'ALL'
      ? PROJECTS
      : PROJECTS.filter((p) => p.category === category);

  const activeAbout = ABOUT_TABS.find((t) => t.id === aboutTab) || ABOUT_TABS[0];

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
    <>
      <CustomCursor />
      <div
        className="progress-bar"
        style={{ transform: `scaleX(${progress})` }}
        aria-hidden="true"
      />

      <header className={`nav ${scrolled ? 'scrolled' : ''}`}>
        <div className="container nav-inner">
          <a href="#hero" className="brand" onClick={() => setMenuOpen(false)}>
            <img src={PROFILE.avatar} alt="Adithya A Shetty" className="brand-img" />
            <span>
              ADITHYA<span className="dot">.</span>
            </span>
          </a>

          <nav className={`nav-links ${menuOpen ? 'open' : ''}`} aria-label="Main navigation">
            <a href="#projects" onClick={() => setMenuOpen(false)}>Projects</a>
            <a href="#skills" onClick={() => setMenuOpen(false)}>Skills</a>
            <a href="#journey" onClick={() => setMenuOpen(false)}>Journey</a>
            <a href="#oos" onClick={() => setMenuOpen(false)}>Out of Syllabus</a>
            <a href="#about" onClick={() => setMenuOpen(false)}>About</a>
            <a href="#contact" onClick={() => setMenuOpen(false)}>Contact</a>
          </nav>

          <div className="nav-right">
            <a
              href={PROFILE.linkedin}
              target="_blank"
              rel="noreferrer"
              className="square-btn"
              aria-label="LinkedIn"
            >
              <Linkedin size={16} />
            </a>
            <a
              href={PROFILE.github}
              target="_blank"
              rel="noreferrer"
              className="square-btn"
              aria-label="GitHub"
            >
              <Github size={16} />
            </a>
            <button
              type="button"
              className="square-btn menu-btn"
              aria-label="Toggle menu"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((o) => !o)}
            >
              {menuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section id="hero" className="hero">
          <div className="container hero-grid">
            <div>
              <div className="live-eyebrow">
                <span className="blink-dot" aria-hidden="true" />
                <span className="mono-label accent">{PROFILE.eyebrow}</span>
              </div>

              <h1 className="hero-title">
                {PROFILE.firstName}
                <br />
                <span className="stroke">{PROFILE.lastName}</span>
                <span className="lime-dot">.</span>
              </h1>

              <p className="hero-role">{PROFILE.role}</p>
              <p className="hero-copy">{PROFILE.heroSummary}</p>

              <div className="hero-actions">
                <a href="#projects" className="btn-lime">
                  View Projects <ArrowUpRight size={16} />
                </a>
                <a href="#contact" className="btn-outline">
                  Let&rsquo;s Talk
                </a>
              </div>
            </div>

            <aside className="terminal-card" aria-label="Live profile terminal">
              <div className="terminal-bar">
                <div className="terminal-dots" aria-hidden="true">
                  <span className="active" />
                  <span />
                  <span />
                </div>
                <span className="mono-label muted">adithya@sjec ~ %</span>
              </div>

              <div className="terminal-body">
                {TERMINAL_LINES.slice(0, visibleLines).map((line, i) => (
                  <div key={line.cmd}>
                    <div className="t-row-cmd">
                      <span className="t-prompt">$</span>
                      {line.cmd}
                      {i === visibleLines - 1 && visibleLines === TERMINAL_LINES.length && (
                        <span className="caret" aria-hidden="true" />
                      )}
                    </div>
                    <div className={`t-row-out ${i === 1 || i === 2 ? 'lime' : ''}`}>
                      {line.out}
                    </div>
                  </div>
                ))}
              </div>

              <div className="terminal-foot">
                <img
                  src={PROFILE.avatar}
                  alt="Adithya coding cat avatar"
                  className="terminal-avatar"
                />
                <div>
                  <strong>{PROFILE.fullName}</strong>
                  <span>{PROFILE.location}</span>
                </div>
              </div>
            </aside>
          </div>
        </section>

        {/* Infinite marquee ribbon */}
        <div className="marquee-wrap" aria-hidden="true">
          <div className="marquee-track">
            {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
              <span className="marquee-item" key={`${item}-${idx}`}>
                {item}
              </span>
            ))}
          </div>
        </div>

        {/* Projects */}
        <section id="projects" className="section">
          <div className="container">
            <div className="section-head">
              <span className="mono-label accent">01 // Selected Work</span>
              <h2 className="section-title">
                Projects<span className="lime-dot">.</span>
              </h2>
              <p className="section-desc">
                I&rsquo;m an intermediate student learning how to use AI properly — not an expert
                claiming everything was hand-written. Every card clearly labels what&rsquo;s still
                in progress and how it was built.
              </p>
            </div>

            <div className="filters" role="tablist" aria-label="Filter projects">
              {PROJECT_CATEGORIES.map((item) => (
                <button
                  key={item}
                  type="button"
                  role="tab"
                  aria-selected={category === item}
                  className={`filter-btn ${category === item ? 'active' : ''}`}
                  onClick={() => setCategory(item)}
                >
                  {item}
                </button>
              ))}
            </div>

            <div className="projects-grid">
              {filteredProjects.map((project) => (
                <article
                  key={project.id}
                  className={`project-card ${project.featured && category === 'ALL' ? 'featured' : ''}`}
                >
                  <div className="project-top">
                    <span className="project-index">
                      {project.index} // {project.eyebrow}
                    </span>
                    {project.status ? (
                      <span className="wip-tag">{project.status}</span>
                    ) : (
                      project.featured && (
                        <span className="spotlight-tag">SPOTLIGHT</span>
                      )
                    )}
                  </div>

                  <h3 className="project-title">{project.title}</h3>
                  <p className="project-tagline">{project.tagline}</p>

                  <div className="tag-row">
                    {project.tags.map((t) => (
                      <span key={t} className="tag">
                        {t}
                      </span>
                    ))}
                  </div>

                  <div className="project-foot">
                    <span className="project-mode">{project.buildMode}</span>
                    <div className="project-links">
                      <button
                        type="button"
                        className="link-lime"
                        onClick={() => setSelectedProject(project)}
                      >
                        Details
                      </button>
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="link-lime"
                      >
                        GitHub <ArrowUpRight size={14} />
                      </a>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Stats Strip */}
        <section id="stats" className="section" style={{ paddingTop: 0 }}>
          <div className="container">
            <div className="stats-grid">
              {STATS.map((s) => (
                <div className="stat-cell" key={s.label}>
                  <div className="stat-num">{s.num}</div>
                  <div className="stat-label">{s.label}</div>
                  <div className="stat-sub">{s.sub}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Honest Two-Track Skills */}
        <section id="skills" className="section">
          <div className="container">
            <div className="section-head">
              <span className="mono-label accent">02 // Skill Matrix</span>
              <h2 className="section-title">
                The Stack<span className="lime-dot">.</span>
              </h2>
              <p className="section-desc">
                Honest separation between the languages I write directly and the frameworks/ML
                tools used with AI-assisted workflows while building projects.
              </p>
            </div>

            <div className="skills-grid">
              <div className="skills-box core">
                <span className="mono-label accent">CORE // HAND-WRITTEN</span>
                <h3>Foundations I Know Directly</h3>
                <p>Daily languages, web basics, OOP/DSA concepts, and version control.</p>
                <div className="core-chips">
                  {CORE_SKILLS.map((s) => (
                    <div className="core-chip" key={s.name}>
                      {s.name}
                      <span>{s.kind}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="skills-box">
                <span className="mono-label muted">PROJECT STACK // AI-ASSISTED</span>
                <h3>Used While Shipping Builds</h3>
                <p>Frameworks and computer vision tools integrated transparently via AI workflows.</p>
                <div className="stack-rows">
                  {PROJECT_STACK.map((item) => (
                    <div className="stack-row" key={item.name}>
                      <strong>{item.name}</strong>
                      <span>{item.note}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Journey */}
        <section id="journey" className="section">
          <div className="container">
            <div className="section-head">
              <span className="mono-label accent">03 // Leadership &amp; Wins</span>
              <h2 className="section-title">
                Journey<span className="lime-dot">.</span>
              </h2>
            </div>

            <div className="timeline">
              {JOURNEY.map((item) => (
                <article
                  key={item.title}
                  className={`timeline-item ${item.featured ? 'featured' : ''}`}
                >
                  <div className="timeline-top">
                    <span className="timeline-tag">{item.tag}</span>
                    <span className="mono-label muted">{item.date}</span>
                  </div>
                  <h3>{item.title}</h3>
                  <div className="timeline-org">{item.org}</div>
                  <p className="timeline-detail">{item.detail}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Out of Syllabus Bento */}
        <section id="oos" className="section">
          <div className="container">
            <div className="section-head">
              <span className="mono-label accent">04 // Out of Syllabus</span>
              <h2 className="section-title">
                Credentials &amp; Campus<span className="lime-dot">.</span>
              </h2>
            </div>

            <div className="bento">
              <div className="bento-card wide">
                <span className="mono-label accent">CERTIFICATIONS</span>
                <h3>Verified Courses &amp; Workshops</h3>
                <div className="cert-list">
                  {CERTIFICATIONS.map((c) => (
                    <div className="cert-mini" key={c.title}>
                      <Award size={16} className="accent-icon" />
                      <div>
                        <strong>{c.title}</strong>
                        <span>{c.issuer}</span>
                        {c.image && (
                          <button
                            type="button"
                            className="link-lime cert-view-btn"
                            onClick={() => setSelectedCert(c)}
                          >
                            View Certificate <ArrowUpRight size={12} />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bento-card">
                <span className="mono-label accent">COMMUNITIES</span>
                <h3>Active Roles</h3>
                <div className="club-item">
                  <strong>GDG on Campus SJEC</strong>
                  <span>Technical Team Member · 2026</span>
                </div>
                <div className="club-item">
                  <strong>Nucleus SJEC</strong>
                  <span>Active Member · ORBIT ’26</span>
                </div>
                <div className="club-item">
                  <strong>LinkedIn Community</strong>
                  <span>1,019 Followers</span>
                </div>
                <div className="club-item">
                  <strong>Languages Spoken</strong>
                  <span>{PROFILE.languages.join(' · ')}</span>
                </div>
              </div>

              <div className="bento-card wide" style={{ gridColumn: '1 / -1' }}>
                <span className="mono-label accent">EDUCATION</span>
                <h3>Academic Background</h3>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                    gap: '1.2rem',
                  }}
                >
                  {EDUCATION.map((edu) => (
                    <div className="edu-row" style={{ borderTop: 0, paddingTop: 0 }} key={edu.degree}>
                      <strong>{edu.degree}</strong>
                      <div className="school">{edu.school}</div>
                      <div className="meta">
                        {edu.period.replace(' (check date)', '')} · {edu.score}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* About Tabs */}
        <section id="about" className="section">
          <div className="container">
            <div className="section-head">
              <span className="mono-label accent">05 // Who I Am</span>
              <h2 className="section-title">
                About<span className="lime-dot">.</span>
              </h2>
            </div>

            <div className="about-box">
              <div className="about-tabs" role="tablist" aria-label="About tabs">
                {ABOUT_TABS.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    aria-selected={aboutTab === t.id}
                    className={`about-tab ${aboutTab === t.id ? 'active' : ''}`}
                    onClick={() => setAboutTab(t.id)}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <div className="about-content">
                <h3>{activeAbout.heading}</h3>
                {activeAbout.body.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Contact */}
        <section id="contact" className="section">
          <div className="container">
            <div className="contact-box">
              <span className="mono-label accent">06 // Get In Touch</span>
              <h2 className="contact-title">
                LET&rsquo;S BUILD SOMETHING REAL<span className="lime-dot">.</span>
              </h2>
              <p className="contact-sub">
                Open to internships, GDG &amp; hackathon collaborations, and practical engineering
                projects around software development and computer vision.
              </p>

              <div className="contact-actions">
                <a href={`mailto:${PROFILE.email}`} className="btn-lime">
                  <Mail size={16} /> Email Me
                </a>
                <button type="button" className="btn-outline" onClick={handleCopyEmail}>
                  {copied ? <Check size={16} /> : <Copy size={16} />}
                  {copied ? 'COPIED EMAIL' : PROFILE.email}
                </button>
                <a
                  href={PROFILE.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-outline"
                >
                  <Linkedin size={16} /> LinkedIn <ArrowUpRight size={14} />
                </a>
                <a
                  href={PROFILE.github}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-outline"
                >
                  <Github size={16} /> GitHub <ArrowUpRight size={14} />
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="container footer-inner">
          <span>© 2026 {PROFILE.fullName}</span>
          <span>GDG ON CAMPUS SJEC · MANGALURU</span>
        </div>
      </footer>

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
          <div className="modal-panel cert-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-topbar">
              <span className="mono-label accent">{selectedCert.issuer}</span>
              <button
                type="button"
                className="square-btn"
                onClick={() => setSelectedCert(null)}
                aria-label="Close certificate preview"
              >
                <X size={18} />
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
    </>
  );
}
