import React, { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { PROFILE, ROADMAP, WORLD_ZONES, WorldZone } from '../data/worldMap';
import { soundEngine } from '../audio/soundEngine';

interface CommandTerminalProps {
  open: boolean;
  futureUnlocked: boolean;
  onClose: () => void;
  onFlyToZone: (zone: WorldZone) => void;
}

interface LogLine {
  type: 'cmd' | 'out' | 'accent';
  text: string;
}

const BOOT_LINES: LogLine[] = [
  { type: 'accent', text: 'TBILISI ANDZA // DRONE FLIGHT CONSOLE' },
  { type: 'out', text: 'Type "help" for commands. Try: whoami, ls, fly sheniuni, fly darge, fly dispenser' },
];

export const CommandTerminal: React.FC<CommandTerminalProps> = ({
  open,
  futureUnlocked,
  onClose,
  onFlyToZone,
}) => {
  const [lines, setLines] = useState<LogLine[]>(BOOT_LINES);
  const [input, setInput] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);
  const bodyRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [open]);

  useEffect(() => {
    if (bodyRef.current) {
      bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
    }
  }, [lines]);

  if (!open) return null;

  const runCommand = (raw: string) => {
    const cmd = raw.trim();
    if (!cmd) return;
    soundEngine.playSwitch();

    const lower = cmd.toLowerCase();
    const out: LogLine[] = [{ type: 'cmd', text: `$ ${cmd}` }];

    if (lower === 'help') {
      out.push(
        { type: 'out', text: 'whoami          — developer dossier' },
        { type: 'out', text: 'ls              — list available Software & Hardware towns' },
        { type: 'out', text: 'fly <town>      — autopilot drone to a town (e.g. fly sheniuni, fly darge)' },
        { type: 'out', text: 'stack           — Java/Spring, Python, AI/ML & hardware stack' },
        { type: 'out', text: 'next            — view future plans (unlocks after exploring all 8 projects)' },
        { type: 'out', text: 'ping tbilisi    — check local status' },
        { type: 'out', text: 'clear           — clear console' }
      );
    } else if (lower === 'clear') {
      setLines(BOOT_LINES);
      return;
    } else if (lower === 'whoami') {
      out.push(
        { type: 'accent', text: `${PROFILE.name} (@${PROFILE.handle}) — ${PROFILE.location}` },
        { type: 'out', text: 'Java + Spring backend dev, Python certified (TBC TechSchool), AI/ML student, hardware builder.' },
        { type: 'out', text: `GitHub: ${PROFILE.github}` }
      );
    } else if (lower === 'ls' || lower === 'ls towns') {
      WORLD_ZONES.filter((z) => z.kind !== 'next' || futureUnlocked).forEach((z) => {
        out.push({
          type: 'out',
          text: `[${z.index}] ${z.id.padEnd(11, ' ')} (${z.district.padEnd(8, ' ')}) — ${z.label}`,
        });
      });
      if (!futureUnlocked) {
        out.push({ type: 'accent', text: '[10] ???         (LOCKED  ) — Explore all 8 projects to reveal The Future' });
      }
    } else if (lower === 'stack') {
      out.push(
        { type: 'accent', text: 'PRIMARY: Java, Spring Boot, Python, REST APIs, SQL' },
        { type: 'out', text: 'STUDYING: AI & Machine Learning (TBC TechSchool), Java Spring (Skillwill College)' },
        { type: 'out', text: 'HARDWARE: Smart Pill Dispenser, Custom Quadcopter, Anti-Parkinson’s Stabilizer' }
      );
    } else if (lower === 'next') {
      if (!futureUnlocked) {
        out.push({ type: 'accent', text: 'LOCKED: Explore all 8 project towns first to unlock The Future!' });
      } else {
        ROADMAP.forEach((r) => {
          out.push({ type: 'accent', text: `${r.code}: ${r.title}` });
          out.push({ type: 'out', text: r.description });
        });
      }
    } else if (lower === 'ping tbilisi') {
      out.push(
        { type: 'out', text: `PING tbilisi.ge (${PROFILE.coordinates}): 64 bytes` },
        { type: 'accent', text: '200 OK — Building in Tbilisi. Open to Java/Spring backend roles & collabs.' }
      );
    } else if (lower.startsWith('fly ') || lower.startsWith('tp ') || lower.startsWith('open ')) {
      const target = lower.replace(/^(fly|tp|open)\s+/, '').trim();
      const match = WORLD_ZONES.find(
        (z) => z.id.includes(target) || z.label.toLowerCase().includes(target)
      );
      if (match) {
        if (match.kind === 'next' && !futureUnlocked) {
          out.push({ type: 'accent', text: 'LOCKED: Explore all 8 project towns first to reveal The Future!' });
        } else {
          onFlyToZone(match);
          onClose();
          return;
        }
      } else {
        out.push({ type: 'out', text: `Town "${target}" not found. Try "ls".` });
      }
    } else {
      out.push({ type: 'out', text: `Unknown command: "${cmd}". Type "help".` });
    }

    setLines((prev) => [...prev, ...out]);
  };

  return (
    <div className="terminal-backdrop" onClick={onClose}>
      <div className="terminal-window" onClick={(e) => e.stopPropagation()}>
        <div className="terminal-bar">
          <span>dachi@tbilisi-andza:~</span>
          <button
            type="button"
            onClick={onClose}
            style={{ color: '#a39e93', display: 'flex', alignItems: 'center' }}
            aria-label="Close terminal"
          >
            <X size={16} />
          </button>
        </div>

        <div className="terminal-body" ref={bodyRef}>
          {lines.map((line, i) => (
            <div
              key={i}
              style={{
                color:
                  line.type === 'accent'
                    ? '#eb5838'
                    : line.type === 'cmd'
                      ? '#e4a94f'
                      : '#ece6d9',
                whiteSpace: 'pre-wrap',
              }}
            >
              {line.text}
            </div>
          ))}
        </div>

        <form
          className="terminal-input-row"
          onSubmit={(e) => {
            e.preventDefault();
            runCommand(input);
            setInput('');
          }}
        >
          <span style={{ color: '#eb5838' }}>$</span>
          <input
            ref={inputRef}
            className="terminal-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="try: fly sheniuni, fly darge, fly dispenser, ls..."
            autoComplete="off"
            spellCheck={false}
          />
        </form>
      </div>
    </div>
  );
};
