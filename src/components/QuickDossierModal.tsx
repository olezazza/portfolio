import React from 'react';
import { ArrowUpRight, Compass, Github, Lock, X } from 'lucide-react';
import { EDUCATION, PROFILE, ROADMAP, WORLD_ZONES, WorldZone } from '../data/worldMap';

interface QuickDossierModalProps {
  open: boolean;
  futureUnlocked: boolean;
  onClose: () => void;
  onFlyToZone: (zone: WorldZone) => void;
}

export const QuickDossierModal: React.FC<QuickDossierModalProps> = ({
  open,
  futureUnlocked,
  onClose,
  onFlyToZone,
}) => {
  if (!open) return null;

  const projectZones = WORLD_ZONES.filter((z) => z.kind === 'project' && z.project);

  return (
    <div className="dossier-modal-backdrop" onClick={onClose}>
      <div className="dossier-modal" onClick={(e) => e.stopPropagation()}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: 16,
            paddingBottom: 18,
            borderBottom: '1px solid var(--border-strong)',
          }}
        >
          <div>
            <div className="section-kicker" style={{ marginBottom: 4 }}>
              QUICK INDEX // {PROFILE.location.toUpperCase()}
            </div>
            <h2 className="dossier-title" style={{ marginBottom: 4 }}>
              {PROFILE.name}
            </h2>
            <p style={{ color: 'var(--ink-muted)', fontSize: '0.92rem', maxWidth: '62ch' }}>
              {PROFILE.subhead}
            </p>
          </div>
          <button type="button" className="hw-btn" onClick={onClose} aria-label="Close dossier">
            <X size={16} />
            <span>CLOSE</span>
          </button>
        </div>

        <div className="section-kicker" style={{ marginTop: 22 }}>
          01 // SOFTWARE &amp; HARDWARE PROJECTS ({projectZones.length})
        </div>
        <div className="dossier-modal-grid">
          {projectZones.map((zone) => {
            const p = zone.project!;
            return (
              <div key={zone.id} className="dossier-mini-card">
                <div>
                  <div
                    className="font-mono"
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: '0.66rem',
                      color: 'var(--accent)',
                      marginBottom: 4,
                    }}
                  >
                    <span>{p.code}</span>
                    <span>{p.year}</span>
                  </div>
                  <div style={{ fontWeight: 700, fontSize: '1rem', marginBottom: 4 }}>
                    {p.title}
                  </div>
                  <p style={{ fontSize: '0.82rem', color: 'var(--ink-muted)', lineHeight: 1.5 }}>
                    {p.whatItIs}
                  </p>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  <button type="button" className="hw-btn" onClick={() => onFlyToZone(zone)}>
                    <Compass size={12} />
                    <span>FLY HERE</span>
                  </button>
                  {p.liveUrl && (
                    <a
                      href={p.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="hw-btn hw-btn-primary"
                      style={{ padding: '6px 10px', fontSize: '0.7rem' }}
                    >
                      <span>LIVE</span>
                      <ArrowUpRight size={12} />
                    </a>
                  )}
                  {(p.githubUrl || p.secondaryGithubUrl) && (
                    <a
                      href={p.githubUrl || p.secondaryGithubUrl?.url}
                      target="_blank"
                      rel="noreferrer"
                      className="hw-btn"
                    >
                      <Github size={12} />
                      <span>CODE</span>
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="section-kicker" style={{ marginTop: 26 }}>
          02 // EDUCATION &amp; THE FUTURE
        </div>
        <div className="dossier-modal-grid">
          {EDUCATION.map((edu) => (
            <div key={edu.program} className="dossier-mini-card">
              <div>
                <div className="font-mono" style={{ fontSize: '0.66rem', color: 'var(--accent)' }}>
                  {edu.tag} · {edu.institution}
                </div>
                <div style={{ fontWeight: 700, margin: '4px 0' }}>{edu.program}</div>
                <p style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>{edu.detail}</p>
              </div>
            </div>
          ))}

          {futureUnlocked ? (
            ROADMAP.map((r) => (
              <div
                key={r.code}
                className="dossier-mini-card"
                style={{ borderTop: '3px solid var(--accent)' }}
              >
                <div>
                  <div className="font-mono" style={{ fontSize: '0.66rem', color: 'var(--accent)' }}>
                    {r.code} · {r.horizon}
                  </div>
                  <div style={{ fontWeight: 700, margin: '4px 0' }}>{r.title}</div>
                  <p style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>{r.description}</p>
                </div>
              </div>
            ))
          ) : (
            <div
              className="dossier-mini-card"
              style={{ borderStyle: 'dashed', justifyContent: 'center', alignItems: 'center', textAlign: 'center', gap: 8 }}
            >
              <Lock size={20} style={{ color: 'var(--accent)' }} />
              <div className="font-mono" style={{ fontSize: '0.72rem', color: 'var(--accent)' }}>
                THE FUTURE IS LOCKED
              </div>
              <p style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
                Fly to all 8 project towns on the Tbilisi night map to unlock what I’m building next.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
