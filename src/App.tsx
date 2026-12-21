import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { PROFILE, PROJECT_ZONE_IDS, WORLD_ZONES, WorldZone } from './data/worldMap';
import { soundEngine } from './audio/soundEngine';
import { DroneTelemetry, WorldCanvas } from './three/WorldCanvas';
import { TitleBriefing } from './components/TitleBriefing';
import { GameHud } from './components/GameHud';
import { ZoneInspector } from './components/ZoneInspector';
import { QuickDossierModal } from './components/QuickDossierModal';
import { CommandTerminal } from './components/CommandTerminal';

export const App: React.FC = () => {
  const [mode, setMode] = useState<'title' | 'playing'>('title');
  const [audioEnabled, setAudioEnabled] = useState(false);
  const [musicEnabled, setMusicEnabled] = useState(true);
  const [terminalOpen, setTerminalOpen] = useState(false);
  const [dossierOpen, setDossierOpen] = useState(false);

  const [activeZone, setActiveZone] = useState<WorldZone | null>(null);
  const [dismissedZoneId, setDismissedZoneId] = useState<string | null>(null);
  const [discoveredIds, setDiscoveredIds] = useState<Set<string>>(() => new Set());
  const [toast, setToast] = useState<string | null>(null);

  const [autopilotTarget, setAutopilotTarget] = useState<{
    x: number;
    z: number;
    nonce: number;
  } | null>(null);

  const [telemetry, setTelemetry] = useState<DroneTelemetry>({
    x: 0,
    z: 8.5,
    heading: 0,
    speed: 0,
    boosting: false,
  });

  // Live 3D town toy states
  const [stabilizationActive, setStabilizationActive] = useState(true);
  const [dispenseStep, setDispenseStep] = useState(0);
  const [droneBoostToy, setDroneBoostToy] = useState(false);
  const [externalPadTrigger, setExternalPadTrigger] = useState<{
    index: number;
    nonce: number;
  } | null>(null);
  const padCycleRef = useRef(0);

  // Track how many of the 8 core projects have been explored -> unlocks The Future!
  const exploredProjectsCount = useMemo(
    () => PROJECT_ZONE_IDS.filter((id) => discoveredIds.has(id)).length,
    [discoveredIds]
  );
  const futureUnlocked = exploredProjectsCount >= PROJECT_ZONE_IDS.length;
  const announcedFutureRef = useRef(false);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(id);
  }, [toast]);

  // Trigger unlock fanfare the moment all 8 projects have been explored
  useEffect(() => {
    if (futureUnlocked && !announcedFutureRef.current) {
      announcedFutureRef.current = true;
      soundEngine.playUnlockFuture();
      showToast('ALL 8 PROJECTS EXPLORED · THE FUTURE PORTAL UNLOCKED SOUTH!');
    }
  }, [futureUnlocked, showToast]);

  const toggleAudio = useCallback(() => {
    setAudioEnabled((prev) => {
      const next = !prev;
      soundEngine.setEnabled(next);
      return next;
    });
  }, []);

  const toggleMusic = useCallback(() => {
    setMusicEnabled((prev) => {
      const next = !prev;
      if (next && !audioEnabled) {
        setAudioEnabled(true);
        soundEngine.setMusicEnabled(true);
        soundEngine.setEnabled(true);
      } else {
        soundEngine.setMusicEnabled(next);
        soundEngine.playSwitch();
      }
      return next;
    });
  }, [audioEnabled]);

  const launchDrone = useCallback(() => {
    setMode('playing');
    if (!audioEnabled) {
      setAudioEnabled(true);
      soundEngine.setEnabled(true);
    } else {
      soundEngine.playDiscover();
    }
    showToast('DRONE LAUNCHED · EXPLORE ALL 8 PROJECTS TO UNLOCK THE FUTURE');
  }, [audioEnabled, showToast]);

  const flyToZone = useCallback(
    (zone: WorldZone) => {
      if (zone.kind === 'next' && !futureUnlocked) return;
      setMode('playing');
      setDossierOpen(false);
      setDismissedZoneId(null);
      setAutopilotTarget({ x: zone.x, z: zone.z, nonce: Date.now() + Math.random() });
      soundEngine.playSwitch();
      showToast(`AUTOPILOT → ${zone.shortLabel}`);
    },
    [futureUnlocked, showToast]
  );

  const handlePadTrigger = useCallback((idx: number) => {
    setAudioEnabled(true);
    soundEngine.playBeatPad(idx, true);
    setExternalPadTrigger({ index: idx, nonce: Date.now() + Math.random() });
  }, []);

  // Future ('next') has NO external links — purely vision text
  const openZoneLive = useCallback(() => {
    if (!activeZone || activeZone.kind !== 'project') return;
    const url = activeZone.project?.liveUrl;
    if (url) {
      soundEngine.playSwitch();
      window.open(url, '_blank', 'noopener,noreferrer');
      showToast(`OPENING ${activeZone.shortLabel} LIVE`);
    }
  }, [activeZone, showToast]);

  const openZoneGithub = useCallback(() => {
    if (!activeZone || activeZone.kind === 'next') return;
    const url =
      activeZone.project?.githubUrl ||
      activeZone.project?.secondaryGithubUrl?.url ||
      (activeZone.kind === 'engine' ? PROFILE.github : null);
    if (url) {
      soundEngine.playSwitch();
      window.open(url, '_blank', 'noopener,noreferrer');
      showToast('OPENING GITHUB REPO');
    }
  }, [activeZone, showToast]);

  const interactZoneToy = useCallback(() => {
    if (!activeZone) return;
    if (activeZone.id === 'stabilizer') {
      setStabilizationActive((v) => !v);
      soundEngine.playSwitch();
    } else if (activeZone.id === 'dispenser') {
      setDispenseStep((s) => s + 1);
      soundEngine.playDispense();
    } else if (activeZone.id === 'drone') {
      setDroneBoostToy((b) => !b);
      soundEngine.playSwitch();
    } else if (activeZone.id === 'ochopintre') {
      const idx = padCycleRef.current % 4;
      padCycleRef.current++;
      handlePadTrigger(idx);
    }
  }, [activeZone, handlePadTrigger]);

  // Global keyboard shortcuts: Enter=launch, E=Live, R=GitHub, F=Interact, Cmd+K/~=CLI
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA');

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setTerminalOpen((o) => !o);
        return;
      }
      if (e.key === 'Escape') {
        if (terminalOpen) setTerminalOpen(false);
        else if (dossierOpen) setDossierOpen(false);
        return;
      }
      if (isTyping || terminalOpen || dossierOpen) return;

      const k = e.key.toLowerCase();
      if (mode === 'title' && e.key === 'Enter') {
        e.preventDefault();
        launchDrone();
        return;
      }
      if (e.key === '`' || e.key === '~') {
        e.preventDefault();
        setTerminalOpen((o) => !o);
        return;
      }
      if (mode === 'playing' && activeZone) {
        if (k === 'e') {
          e.preventDefault();
          openZoneLive();
        } else if (k === 'r') {
          e.preventDefault();
          openZoneGithub();
        } else if (k === 'f') {
          e.preventDefault();
          interactZoneToy();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    mode,
    terminalOpen,
    dossierOpen,
    activeZone,
    launchDrone,
    openZoneLive,
    openZoneGithub,
    interactZoneToy,
  ]);

  const handleEnterZone = useCallback(
    (zone: WorldZone | null) => {
      // Always auto-open the full story popup whenever entering a town!
      setDismissedZoneId(null);
      setActiveZone(zone);
      if (!zone) return;

      setDiscoveredIds((prev) => {
        if (prev.has(zone.id)) return prev;
        const next = new Set(prev);
        next.add(zone.id);
        soundEngine.playDiscover();
        const nextProjectCount = PROJECT_ZONE_IDS.filter((id) => next.has(id)).length;
        if (zone.kind === 'project' && nextProjectCount < PROJECT_ZONE_IDS.length) {
          showToast(
            `DISCOVERED ${zone.shortLabel} · ${nextProjectCount}/${PROJECT_ZONE_IDS.length} PROJECTS`
          );
        } else if (zone.kind === 'next') {
          showToast('ENTERED THE FUTURE · WHAT’S COMING NEXT');
        }
        return next;
      });
    },
    [showToast]
  );

  const handleBarrelRoll = useCallback(() => {
    soundEngine.playBarrelRoll();
  }, []);

  return (
    <div className="game-viewport">
      {/* FULL-SCREEN TBILISI NIGHT WORLD WITH REAL 3D PROJECT TOWNS */}
      <WorldCanvas
        mode={mode}
        futureUnlocked={futureUnlocked}
        autopilotTarget={autopilotTarget}
        discoveredIds={discoveredIds}
        stabilizationActive={stabilizationActive}
        dispenseStep={dispenseStep}
        droneBoostToy={droneBoostToy}
        externalPadTrigger={externalPadTrigger}
        onEnterZone={handleEnterZone}
        onBarrelRoll={handleBarrelRoll}
        onTelemetry={setTelemetry}
        onPadClick={handlePadTrigger}
      />

      {mode === 'title' && (
        <TitleBriefing
          audioEnabled={audioEnabled}
          onLaunch={launchDrone}
          onOpenDossier={() => {
            soundEngine.playSwitch();
            setDossierOpen(true);
          }}
          onToggleAudio={toggleAudio}
        />
      )}

      {mode === 'playing' && (
        <>
          <GameHud
            audioEnabled={audioEnabled}
            musicEnabled={musicEnabled}
            telemetry={telemetry}
            activeZone={activeZone}
            discoveredIds={discoveredIds}
            exploredProjectsCount={exploredProjectsCount}
            futureUnlocked={futureUnlocked}
            onToggleAudio={toggleAudio}
            onToggleMusic={toggleMusic}
            onOpenTerminal={() => {
              soundEngine.playSwitch();
              setTerminalOpen(true);
            }}
            onOpenDossier={() => {
              soundEngine.playSwitch();
              setDossierOpen(true);
            }}
            onReturnTitle={() => {
              soundEngine.playSwitch();
              setMode('title');
            }}
            onAutopilotToZone={flyToZone}
            onOpenLive={openZoneLive}
            onOpenGithub={openZoneGithub}
            onInteractToy={interactZoneToy}
          />

          {activeZone && dismissedZoneId !== activeZone.id && (
            <ZoneInspector
              zone={activeZone}
              stabilizationActive={stabilizationActive}
              dispenseStep={dispenseStep}
              droneBoostToy={droneBoostToy}
              onToggleStabilization={() => setStabilizationActive((v) => !v)}
              onDispense={() => setDispenseStep((s) => s + 1)}
              onToggleDroneBoost={() => setDroneBoostToy((b) => !b)}
              onTriggerPad={handlePadTrigger}
              onDismiss={() => setDismissedZoneId(activeZone.id)}
            />
          )}
        </>
      )}

      {toast && <div className="discovery-toast">{toast}</div>}

      <QuickDossierModal
        open={dossierOpen}
        futureUnlocked={futureUnlocked}
        onClose={() => setDossierOpen(false)}
        onFlyToZone={flyToZone}
      />

      <CommandTerminal
        open={terminalOpen}
        futureUnlocked={futureUnlocked}
        onClose={() => setTerminalOpen(false)}
        onFlyToZone={flyToZone}
      />
    </div>
  );
};
