import React from 'react';
import {
  ArrowUpRight,
  Github,
  MapPin,
  Music,
  RotateCw,
  ShieldCheck,
  ShieldOff,
  Sparkles,
  Wind,
  X,
} from 'lucide-react';
import { EDUCATION, PROFILE, ROADMAP, STACK_GROUPS, WorldZone } from '../data/worldMap';
import { soundEngine } from '../audio/soundEngine';

interface ZoneInspectorProps {
  zone: WorldZone;
  stabilizationActive: boolean;
  dispenseStep: number;
  droneBoostToy: boolean;
  onToggleStabilization: () => void;
  onDispense: () => void;
  onToggleDroneBoost: () => void;
  onTriggerPad: (idx: number) => void;
  onDismiss: () => void;
}

const PAD_LABELS = ['KICK', 'SNARE', 'HAT', 'SYNTH'];

export const ZoneInspector: React.FC<ZoneInspectorProps> = ({
  zone,
  stabilizationActive,
  dispenseStep,
  droneBoostToy,
  onToggleStabilization,
  onDispense,
  onToggleDroneBoost,
  onTriggerPad,
  onDismiss,
}) => {
  // ENGINE ROOM TOWN
  if (zone.kind === 'engine') {
    return (
      <aside className="inspector-card" key={zone.id}>
        <div>
          <div className="dossier-code">
            <span>TOWN {zone.index} // ENGINE ROOM</span>
            <button type="button" onClick={onDismiss} aria-label="Close panel">
              <X size={16} />
            </button>
          </div>
          <h2 className="dossier-title">Backend &amp; Education</h2>
          <p className="dossier-tagline">Java + Spring rigor meets Python, AI/ML &amp; hardware.</p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 16 }}>
            {EDUCATION.map((edu) => (
              <div
                key={edu.program}
                style={{
                  padding: 12,
                  background: 'var(--bg-inset)',
                  borderLeft: '3px solid var(--accent)',
                }}
              >
                <div
                  className="font-mono"
                  style={{ fontSize: '0.68rem', color: 'var(--accent)', marginBottom: 3 }}
                >
                  {edu.tag} · {edu.institution}
                </div>
                <div style={{ fontWeight: 700, fontSize: '0.94rem', marginBottom: 3 }}>
                  {edu.program}
                </div>
                <div style={{ fontSize: '0.82rem', color: 'var(--ink-muted)' }}>{edu.detail}</div>
              </div>
            ))}
          </div>

          <div className="chip-row">
            {STACK_GROUPS.flatMap((g) => g.items)
              .slice(0, 12)
              .map((item) => (
                <span key={item} className="chip">
                  {item}
                </span>
              ))}
          </div>
        </div>

        <div className="dossier-links">
          <a href={PROFILE.github} target="_blank" rel="noreferrer" className="hw-btn hw-btn-primary">
            <span className="kbd-cap" style={{ background: '#14171f', color: '#f0eadc' }}>
              R
            </span>
            <Github size={14} />
            <span>GITHUB / OLEZAZZA</span>
            <ArrowUpRight size={14} />
          </a>
        </div>
      </aside>
    );
  }

  // FUTURE PORTAL — UNLOCKED AFTER ALL 8 PROJECTS (PURE TEXT / VISION, NO SHENIUNI LINK)
  if (zone.kind === 'next') {
    return (
      <aside
        className="inspector-card"
        key={zone.id}
        style={{ borderColor: 'var(--accent)', boxShadow: '0 0 40px rgba(235, 88, 56, 0.22)' }}
      >
        <div>
          <div className="dossier-code">
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Sparkles size={13} />
              <span>UNLOCKED // THE FUTURE</span>
            </span>
            <button type="button" onClick={onDismiss} aria-label="Close panel">
              <X size={16} />
            </button>
          </div>
          <h2 className="dossier-title">What’s Coming Next</h2>
          <p className="dossier-tagline">
            You explored all 8 builds. Here is where the road goes next.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 12 }}>
            {ROADMAP.map((r) => (
              <div
                key={r.code}
                style={{
                  padding: 16,
                  background: 'var(--bg-inset)',
                  borderTop: '3px solid var(--accent)',
                }}
              >
                <div
                  className="font-mono"
                  style={{ fontSize: '0.68rem', color: 'var(--accent)', marginBottom: 5 }}
                >
                  {r.code} · {r.horizon}
                </div>
                <div style={{ fontWeight: 700, fontSize: '1.05rem', marginBottom: 8 }}>
                  {r.title}
                </div>
                <p style={{ fontSize: '0.88rem', color: 'var(--ink-muted)', lineHeight: 1.62 }}>
                  {r.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div
          className="font-mono"
          style={{
            paddingTop: 14,
            borderTop: '1px solid var(--border)',
            fontSize: '0.72rem',
            color: 'var(--ink-muted)',
          }}
        >
          IN ACTIVE DEVELOPMENT · TBILISI → GLOBAL
        </div>
      </aside>
    );
  }

  // PROJECT TOWNS — FULL AUTO-OPENING STORY POPUP
  const p = zone.project;
  if (!p) return null;

  return (
    <aside
      className="inspector-card"
      key={zone.id}
      style={{ borderColor: 'var(--accent)' }}
    >
      <div>
        <div className="dossier-code">
          <span>{zone.subtitle}</span>
          <button type="button" onClick={onDismiss} aria-label="Close story">
            <X size={16} />
          </button>
        </div>

        <h2 className="dossier-title">{p.title}</h2>
        <p className="dossier-tagline">{p.tagline}</p>

        {/* WHERE & WHEN BUILT */}
        <div
          className="font-mono"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 7,
            fontSize: '0.72rem',
            color: 'var(--brass)',
            marginBottom: 12,
          }}
        >
          <MapPin size={13} style={{ flexShrink: 0 }} />
          <span>{p.whereBuilt}</span>
        </div>

        {p.metric && <div className="dossier-metric">{p.metric}</div>}

        {/* LIVE INTERACTIVE TOWN CONTROLS ([F]) */}
        {p.id === 'stabilizer' && (
          <div className="toy-panel">
            <span className="toy-panel-label">PRESS [F] // LIVE GYRO BENCH</span>
            <button
              type="button"
              className={`hw-btn ${stabilizationActive ? 'is-active' : ''}`}
              onClick={() => {
                onToggleStabilization();
                soundEngine.playSwitch();
              }}
            >
              {stabilizationActive ? <ShieldCheck size={14} /> : <ShieldOff size={14} />}
              <span>STABILIZATION: {stabilizationActive ? 'ACTIVE' : 'BYPASSED'}</span>
            </button>
          </div>
        )}

        {p.id === 'ochopintre' && (
          <div className="toy-panel">
            <span className="toy-panel-label">PRESS [F] OR CLICK STUDIO PADS</span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {PAD_LABELS.map((lbl, idx) => (
                <button
                  key={lbl}
                  type="button"
                  className="hw-btn"
                  onClick={() => onTriggerPad(idx)}
                >
                  <Music size={12} />
                  <span>{lbl}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {p.id === 'dispenser' && (
          <div className="toy-panel">
            <span className="toy-panel-label">PRESS [F] // ROTARY PILL ATRIUM</span>
            <button
              type="button"
              className="hw-btn is-active"
              onClick={() => {
                onDispense();
                soundEngine.playDispense();
              }}
            >
              <RotateCw size={14} />
              <span>DISPENSE DOSE #{(dispenseStep % 8) + 1}</span>
            </button>
          </div>
        )}

        {p.id === 'drone' && (
          <div className="toy-panel">
            <span className="toy-panel-label">PRESS [F] // HANGAR TEST BENCH</span>
            <button
              type="button"
              className={`hw-btn ${droneBoostToy ? 'is-active' : ''}`}
              onClick={() => {
                onToggleDroneBoost();
                soundEngine.playSwitch();
              }}
            >
              <Wind size={14} />
              <span>{droneBoostToy ? 'ROTORS: MAX RPM' : 'REV HANGAR DRONE'}</span>
            </button>
          </div>
        )}

        {/* WHAT IT IS */}
        <div
          className="font-mono"
          style={{ fontSize: '0.66rem', color: 'var(--accent)', letterSpacing: '0.08em', marginBottom: 4 }}
        >
          WHAT IT IS
        </div>
        <p className="dossier-body">{p.whatItIs}</p>

        {/* THE STORY / WHY WE BUILT IT */}
        <div
          className="font-mono"
          style={{ fontSize: '0.66rem', color: 'var(--pcb)', letterSpacing: '0.08em', marginBottom: 4 }}
        >
          THE STORY &amp; WHY I BUILT IT
        </div>
        <p className="dossier-body" style={{ color: 'var(--ink-muted)' }}>
          {p.whyBuilt}
        </p>

        {/* HOW IT WAS MADE */}
        <div className="dossier-arch">
          <strong>HOW IT WAS MADE // </strong>
          {p.architectureNote}
        </div>

        <div className="chip-row">
          {p.stack.map((tech) => (
            <span key={tech} className="chip">
              {tech}
            </span>
          ))}
        </div>
      </div>

      <div className="dossier-links">
        {p.liveUrl && (
          <a href={p.liveUrl} target="_blank" rel="noreferrer" className="hw-btn hw-btn-primary">
            <span className="kbd-cap" style={{ background: '#14171f', color: '#f0eadc' }}>
              E
            </span>
            <span>VISIT LIVE</span>
            <ArrowUpRight size={14} />
          </a>
        )}
        {p.githubUrl && (
          <a href={p.githubUrl} target="_blank" rel="noreferrer" className="hw-btn">
            <span className="kbd-cap">R</span>
            <Github size={14} />
            <span>GITHUB</span>
          </a>
        )}
        {p.secondaryGithubUrl && (
          <a href={p.secondaryGithubUrl.url} target="_blank" rel="noreferrer" className="hw-btn">
            <span className="kbd-cap">R</span>
            <Github size={14} />
            <span>{p.secondaryGithubUrl.label}</span>
          </a>
        )}
        {!p.liveUrl && !p.githubUrl && !p.secondaryGithubUrl && (
          <span className="font-mono" style={{ fontSize: '0.72rem', color: 'var(--ink-muted)' }}>
            PHYSICAL HARDWARE PROTOTYPE · BUILT IN TBILISI
          </span>
        )}
      </div>
    </aside>
  );
};
