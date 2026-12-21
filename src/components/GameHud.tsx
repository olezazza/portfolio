import React from 'react';
import {
  Compass,
  FileText,
  Home,
  Lock,
  Music,
  Sparkles,
  Terminal,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { PROJECT_ZONE_IDS, WORLD_ZONES, WorldZone } from '../data/worldMap';
import { DroneTelemetry } from '../three/WorldCanvas';

interface GameHudProps {
  audioEnabled: boolean;
  musicEnabled: boolean;
  telemetry: DroneTelemetry;
  activeZone: WorldZone | null;
  discoveredIds: Set<string>;
  exploredProjectsCount: number;
  futureUnlocked: boolean;
  onToggleAudio: () => void;
  onToggleMusic: () => void;
  onOpenTerminal: () => void;
  onOpenDossier: () => void;
  onReturnTitle: () => void;
  onAutopilotToZone: (zone: WorldZone) => void;
  onOpenLive: () => void;
  onOpenGithub: () => void;
  onInteractToy: () => void;
}

export const GameHud: React.FC<GameHudProps> = ({
  audioEnabled,
  musicEnabled,
  telemetry,
  activeZone,
  discoveredIds,
  exploredProjectsCount,
  futureUnlocked,
  onToggleAudio,
  onToggleMusic,
  onOpenTerminal,
  onOpenDossier,
  onReturnTitle,
  onAutopilotToZone,
  onOpenLive,
  onOpenGithub,
  onInteractToy,
}) => {
  const toRadarPct = (val: number) => 50 + (val / 48) * 43;

  // Note: Future zone ('next') has NO live/github links — purely vision text
  const hasLive = Boolean(activeZone?.kind === 'project' && activeZone?.project?.liveUrl);
  const hasGithub = Boolean(
    (activeZone?.kind === 'project' &&
      (activeZone?.project?.githubUrl || activeZone?.project?.secondaryGithubUrl)) ||
      activeZone?.kind === 'engine'
  );
  const toyLabel =
    activeZone?.id === 'stabilizer'
      ? 'TOGGLE STABILIZER'
      : activeZone?.id === 'ochopintre'
        ? 'PLAY BEAT PAD'
        : activeZone?.id === 'dispenser'
          ? 'DISPENSE PILL'
          : activeZone?.id === 'drone'
            ? 'REV HANGAR DRONE'
            : null;

  const futureZone = WORLD_ZONES.find((z) => z.kind === 'next');
  const visibleRadarZones = WORLD_ZONES.filter((z) => z.kind !== 'next' || futureUnlocked);

  return (
    <div className="hud-layer">
      {/* TOP BAR */}
      <div className="hud-top">
        <div className="hud-pill hud-interactive">
          <span className="brand-led" />
          <div className="hud-progress">
            <span className="hud-stat-badge" title="Explore all 8 projects to unlock The Future">
              <Compass size={14} style={{ color: 'var(--accent)' }} />
              <span>
                PROJECTS {exploredProjectsCount}/{PROJECT_ZONE_IDS.length}
              </span>
            </span>

            <span style={{ color: 'var(--border-strong)' }}>|</span>

            {futureUnlocked && futureZone ? (
              <button
                type="button"
                className="hw-btn is-active"
                style={{ padding: '3px 9px', fontSize: '0.68rem' }}
                onClick={() => onAutopilotToZone(futureZone)}
              >
                <Sparkles size={12} />
                <span>FUTURE UNLOCKED · FLY</span>
              </button>
            ) : (
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                  color: 'var(--ink-muted)',
                  fontSize: '0.68rem',
                }}
              >
                <Lock size={12} />
                <span>FUTURE LOCKED</span>
              </span>
            )}
          </div>
        </div>

        <div className="hud-controls-row hud-interactive">
          <button
            type="button"
            className={`hw-btn ${audioEnabled && musicEnabled ? 'is-active' : ''}`}
            onClick={onToggleMusic}
            title={audioEnabled && musicEnabled ? 'Mute relaxing music' : 'Play relaxing music'}
          >
            <Music size={14} />
            <span>{audioEnabled && musicEnabled ? 'MUSIC' : 'MUTE'}</span>
          </button>

          <button
            type="button"
            className={`hw-btn ${audioEnabled ? 'is-active' : ''}`}
            onClick={onToggleAudio}
            title="Toggle all sound & music"
          >
            {audioEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
          </button>

          <button type="button" className="hw-btn" onClick={onOpenDossier} title="Quick Index">
            <FileText size={14} />
            <span>INDEX</span>
          </button>

          <button type="button" className="hw-btn" onClick={onOpenTerminal} title="CLI (Cmd+K)">
            <Terminal size={14} />
            <span>CLI</span>
          </button>

          <button type="button" className="hw-btn" onClick={onReturnTitle} title="Title Screen">
            <Home size={14} />
          </button>
        </div>
      </div>

      {/* BOTTOM-LEFT INTERACTIVE TBILISI DISTRICT RADAR */}
      <div className="radar-wrap">
        <div className="radar-header">
          <span>TBILISI MAP</span>
          <span>AUTOPILOT</span>
        </div>

        <div className="radar-disc">
          <div className="radar-cross-h" />
          <div className="radar-cross-v" />

          {/* Center Tbilisi Andza */}
          <div
            title="Tbilisi Andza (Center)"
            style={{
              position: 'absolute',
              left: '50%',
              top: '50%',
              width: 7,
              height: 7,
              borderRadius: '50%',
              background: '#eb5838',
              transform: 'translate(-50%, -50%)',
              pointerEvents: 'none',
            }}
          />

          {visibleRadarZones.map((z) => {
            const isDiscovered = discoveredIds.has(z.id);
            const isActive = activeZone?.id === z.id;
            const dotSize =
              z.scale === 'flagship' ? 14 : z.scale === 'large' ? 12 : z.scale === 'small' ? 8 : 10;
            const districtColor =
              z.district === 'SOFTWARE'
                ? '#2ec28b'
                : z.district === 'HARDWARE'
                  ? '#e4a94f'
                  : '#eb5838';

            return (
              <button
                key={z.id}
                type="button"
                className={`radar-dot ${isActive ? 'is-active' : ''}`}
                style={{
                  left: `${toRadarPct(z.x)}%`,
                  top: `${toRadarPct(z.z)}%`,
                  width: dotSize,
                  height: dotSize,
                  background: districtColor,
                  opacity: isDiscovered ? 1 : 0.78,
                  borderColor: isDiscovered ? '#f0eadc' : '#080a0f',
                }}
                title={`Fly to ${z.shortLabel} (${z.subtitle})`}
                onClick={() => onAutopilotToZone(z)}
              />
            );
          })}

          <div
            className="radar-drone"
            style={{
              left: `${toRadarPct(telemetry.x)}%`,
              top: `${toRadarPct(telemetry.z)}%`,
              transform: `translate(-50%, -50%) rotate(${-telemetry.heading}rad)`,
            }}
          />
        </div>

        <div className="radar-legend">
          <span style={{ color: '#2ec28b' }}>● SW WEST</span>
          <span style={{ color: '#e4a94f' }}>● HW EAST</span>
        </div>
        <div className="radar-hint">CLICK ANY TOWN TO AUTOPILOT</div>
      </div>

      {/* CONTEXTUAL TOWN ACTION BAR ([E] LIVE / [R] GITHUB / [F] INTERACT) */}
      {activeZone && (hasLive || hasGithub || toyLabel) && (
        <div className="zone-hotkey-bar">
          {hasLive && (
            <button type="button" className="hotkey-action-btn" onClick={onOpenLive}>
              <span className="kbd-cap">E</span>
              <span>VISIT LIVE</span>
            </button>
          )}
          {hasGithub && (
            <button type="button" className="hotkey-action-btn" onClick={onOpenGithub}>
              <span className="kbd-cap">R</span>
              <span>GITHUB</span>
            </button>
          )}
          {toyLabel && (
            <button type="button" className="hotkey-action-btn" onClick={onInteractToy}>
              <span className="kbd-cap">F</span>
              <span>{toyLabel}</span>
            </button>
          )}
        </div>
      )}

      {/* BOTTOM FLIGHT CONTROLS */}
      <div className="flight-hint-bar">
        <strong>WASD</strong> FLY · <strong>SPACE</strong> BOOST · <strong>C</strong> SPIN DRONE ·{' '}
        <strong>CLICK GROUND</strong> AUTOPILOT
      </div>
    </div>
  );
};
