import { useEffect } from 'react';
import { X, ArrowUpRight, CheckCircle2 } from 'lucide-react';

export default function ProjectModal({ project, onClose }) {
  useEffect(() => {
    if (!project) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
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
          <span className="panel-eyebrow">{project.eyebrow}</span>
          <button
            type="button"
            className="top-icon-btn"
            onClick={onClose}
            aria-label="Close details"
          >
            <X size={16} />
          </button>
        </div>

        <h3 id="modal-project-title" className="modal-title">
          {project.title}
        </h3>
        {project.status && <span className="wip-badge">{project.status}</span>}
        <p className="modal-desc">{project.description}</p>

        <ul className="modal-list">
          {project.highlights.map((item) => (
            <li key={item}>
              <CheckCircle2 size={15} style={{ color: '#fde68a', flexShrink: 0, marginTop: 3 }} />
              <span>{item}</span>
            </li>
          ))}
        </ul>

        <div className="chip-wrap" style={{ marginTop: '1rem' }}>
          {project.tags.map((t) => (
            <span key={t} className="chip">
              {t}
            </span>
          ))}
        </div>

        <div className="modal-actions">
          <a
            href={project.githubUrl}
            target="_blank"
            rel="noreferrer"
            className="contact-pill primary"
          >
            View on GitHub <ArrowUpRight size={15} />
          </a>
          {project.secondaryUrl && (
            <a
              href={project.secondaryUrl}
              target="_blank"
              rel="noreferrer"
              className="contact-pill"
            >
              Docs Repo <ArrowUpRight size={15} />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
