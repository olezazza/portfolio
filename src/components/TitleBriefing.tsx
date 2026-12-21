import React from 'react';
import { ArrowUpRight, FileText, Github, Play, Volume2, VolumeX } from 'lucide-react';
import { PROFILE } from '../data/portfolioData';

interface TitleBriefingProps {
  audioEnabled: boolean;
  onLaunch: () => void;
  onOpenDossier: () => void;
  onToggleAudio: () => void;
}

export const TitleBriefing: React.FC<TitleBriefingProps> = ({
  audioEnabled,
  onLaunch,
  onOpenDossier,
  onToggleAudio,
}) => {
  return (
    <div className="briefing-overlay">
      <div className="briefing-top">
        <div className="hud-pill hud-interactive">
          <span className="brand-led" />
          <strong>DACHI GULUA</strong>
          <span style={{ color: 'var(--ink-muted)' }}>· TBILISI ANDZA · 41.7°N</span>
        </div>

        <div className="hud-controls-row hud-interactive">
          <button
            type="button"
            className={`hw-btn ${audioEnabled ? 'is-active' : ''}`}
            onClick={onToggleAudio}
          >
            {audioEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
            <span>{audioEnabled ? 'MUSIC ON' : 'MUSIC'}</span>
          </button>
        </div>
      </div>

      <div className="briefing-card">
        <div className="spec-kicker" style={{ marginBottom: 16 }}>
          <span>TBILISI NIGHT MAP</span>
          <span>·</span>
          <span>SOFTWARE WEST · HARDWARE EAST</span>
        </div>

        <h1 className="briefing-title">
          Dachi <span className="serif-accent">Gulua</span>
        </h1>

        <p className="briefing-bio">
          Java &amp; Spring backend developer, hardware builder, and indie maker in{' '}
          <strong>Tbilisi, Georgia</strong>. Launch from <strong>Tbilisi Andza</strong> and fly
          west down the <span style={{ color: '#2ec28b' }}>Software Highway</span> or east down the{' '}
          <span style={{ color: '#e4a94f' }}>Hardware Corridor</span> — every project is its own
          3D town built to scale.
        </p>

        <div className="briefing-stats">
          <div className="telemetry-cell">
            <span className="telemetry-val">3,500+</span>
            <span className="telemetry-label">SheniUni Runs</span>
          </div>
          <div className="telemetry-cell">
            <span className="telemetry-val">10</span>
            <span className="telemetry-label">Project Towns</span>
          </div>
          <div className="telemetry-cell">
            <span className="telemetry-val">SW + HW</span>
            <span className="telemetry-label">2 Districts</span>
          </div>
        </div>

        <div className="briefing-actions">
          <button type="button" className="launch-btn" onClick={onLaunch}>
            <Play size={16} fill="currentColor" />
            <span>LAUNCH DRONE</span>
          </button>

          <button type="button" className="hw-btn" onClick={onOpenDossier}>
            <FileText size={14} />
            <span>QUICK INDEX</span>
          </button>

          <a href={PROFILE.github} target="_blank" rel="noreferrer" className="hw-btn">
            <Github size={14} />
            <span>@OLEZAZZA</span>
            <ArrowUpRight size={13} />
          </a>
        </div>
      </div>

      <div className="briefing-foot">
        <span>[ENTER] LAUNCH · [WASD] FLY · [SPACE] BOOST · [C] SPIN DRONE</span>
        <span>JAVA · SPRING · PYTHON · AI/ML · HARDWARE</span>
      </div>
    </div>
  );
};
