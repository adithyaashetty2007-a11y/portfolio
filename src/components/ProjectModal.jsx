import { useEffect } from 'react';
import { X, ArrowUpRight, CheckCircle2, Sparkles, Code2 } from 'lucide-react';

export default function ProjectModal({ project, onClose }) {
  useEffect(() => {
    if (!project) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-project-title"
      onClick={onClose}
    >
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-topbar">
          <span className="mono-label accent">
            {project.index} // {project.eyebrow}
          </span>
          <button
            type="button"
            className="square-btn"
            onClick={onClose}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        <h3 id="modal-project-title" className="modal-title">
          {project.title}
        </h3>
        <p className="modal-desc">{project.description}</p>

        <div className="mode-pill">
          {project.buildMode.toLowerCase().includes('ai') ? (
            <Sparkles size={13} />
          ) : (
            <Code2 size={13} />
          )}
          <span>{project.buildMode}</span>
        </div>

        <div className="modal-list-wrap">
          <div className="mono-label muted">Key Highlights</div>
          <ul className="modal-list">
            {project.highlights.map((item) => (
              <li key={item}>
                <CheckCircle2 size={15} className="accent-icon" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="tag-row">
          {project.tags.map((t) => (
            <span key={t} className="tag">
              {t}
            </span>
          ))}
        </div>

        <div className="modal-actions">
          <a
            href={project.githubUrl}
            target="_blank"
            rel="noreferrer"
            className="btn-lime"
          >
            VIEW ON GITHUB <ArrowUpRight size={16} />
          </a>
          {project.secondaryUrl && (
            <a
              href={project.secondaryUrl}
              target="_blank"
              rel="noreferrer"
              className="btn-outline"
            >
              DOCS REPO <ArrowUpRight size={16} />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
