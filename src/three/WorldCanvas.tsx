import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import {
  ENGINE_ROAD,
  FUTURE_ROAD,
  HARDWARE_ROADS,
  SOFTWARE_ROADS,
  WORLD_ZONES,
  WorldZone,
} from '../data/worldMap';
import { buildTown, BuiltTown, TownInteractiveState } from './towns';

export interface DroneTelemetry {
  x: number;
  z: number;
  heading: number;
  speed: number;
  boosting: boolean;
}

interface WorldCanvasProps {
  mode: 'title' | 'playing';
  futureUnlocked: boolean;
  autopilotTarget: { x: number; z: number; nonce: number } | null;
  discoveredIds: Set<string>;
  stabilizationActive: boolean;
  dispenseStep: number;
  droneBoostToy: boolean;
  externalPadTrigger: { index: number; nonce: number } | null;
  onEnterZone: (zone: WorldZone | null) => void;
  onBarrelRoll: () => void;
  onTelemetry: (telemetry: DroneTelemetry) => void;
  onPadClick: (padIndex: number) => void;
}

function makeSignSprite(
  title: string,
  subtitle: string,
  accentColor: string,
  large = false
): THREE.Sprite {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = 'rgba(11, 14, 20, 0.92)';
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = large ? 5 : 4;
  ctx.fillRect(10, 14, canvas.width - 20, canvas.height - 28);
  ctx.strokeRect(10, 14, canvas.width - 20, canvas.height - 28);

  ctx.fillStyle = accentColor;
  ctx.font = '600 20px "IBM Plex Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(subtitle, canvas.width / 2, 50);

  ctx.fillStyle = '#f2ece1';
  ctx.font = `800 ${large ? 38 : 32}px "Syne", sans-serif`;
  ctx.fillText(title, canvas.width / 2, 94);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: texture, transparent: true, depthTest: true })
  );
  sprite.scale.set(large ? 8.2 : 6.2, large ? 2.05 : 1.55, 1);
  return sprite;
}

/**
 * Sleek glowing highway lettering painted FLAT onto the dark ground along a road
 * (replaces awkward mid-air floating billboard boxes!).
 */
function makeGroundHighwayMark(label: string, colorHex: string): THREE.Mesh {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 160;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Subtle top & bottom painted highway stripe borders
  ctx.fillStyle = colorHex;
  ctx.globalAlpha = 0.78;
  ctx.fillRect(28, 22, canvas.width - 56, 6);
  ctx.fillRect(28, canvas.height - 28, canvas.width - 56, 6);

  // Crisp glowing stencil text
  ctx.globalAlpha = 1;
  ctx.shadowColor = colorHex;
  ctx.shadowBlur = 16;
  ctx.fillStyle = colorHex;
  ctx.font = '800 54px "Syne", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, canvas.width / 2, canvas.height / 2 + 2);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(8.2, 2.55),
    new THREE.MeshBasicMaterial({
      map: texture,
      transparent: true,
      depthWrite: false,
    })
  );
  mesh.rotation.x = -Math.PI / 2;
  return mesh;
}

function createRoadGroup(
  points: Array<[number, number]>,
  edgeHex: number,
  roadWidth = 2.4
): THREE.Group {
  const roadGroup = new THREE.Group();
  const asphaltMat = new THREE.MeshStandardMaterial({
    color: 0x161a24,
    roughness: 0.9,
    metalness: 0.1,
  });
  const glowMat = new THREE.MeshBasicMaterial({
    color: edgeHex,
    transparent: true,
    opacity: 0.72,
  });

  for (let i = 0; i < points.length - 1; i++) {
    const [x1, z1] = points[i];
    const [x2, z2] = points[i + 1];
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    const angle = Math.atan2(dx, dz);
    const mx = (x1 + x2) / 2;
    const mz = (z1 + z2) / 2;

    const road = new THREE.Mesh(new THREE.PlaneGeometry(roadWidth, len), asphaltMat);
    road.rotation.x = -Math.PI / 2;
    road.rotation.z = angle;
    road.position.set(mx, 0.04, mz);
    road.receiveShadow = true;
    roadGroup.add(road);

    const centerLine = new THREE.Mesh(new THREE.PlaneGeometry(0.16, len), glowMat);
    centerLine.rotation.x = -Math.PI / 2;
    centerLine.rotation.z = angle;
    centerLine.position.set(mx, 0.06, mz);
    roadGroup.add(centerLine);
  }
  return roadGroup;
}

export const WorldCanvas: React.FC<WorldCanvasProps> = ({
  mode,
  futureUnlocked,
  autopilotTarget,
  discoveredIds,
  stabilizationActive,
  dispenseStep,
  droneBoostToy,
  externalPadTrigger,
  onEnterZone,
  onBarrelRoll,
  onTelemetry,
  onPadClick,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);

  const modeRef = useRef(mode);
  modeRef.current = mode;

  const futureUnlockedRef = useRef(futureUnlocked);
  futureUnlockedRef.current = futureUnlocked;

  const discoveredRef = useRef(discoveredIds);
  discoveredRef.current = discoveredIds;

  const callbacksRef = useRef({ onEnterZone, onBarrelRoll, onTelemetry, onPadClick });
  callbacksRef.current = { onEnterZone, onBarrelRoll, onTelemetry, onPadClick };

  const autopilotRef = useRef<{ x: number; z: number } | null>(null);
  useEffect(() => {
    if (autopilotTarget) {
      autopilotRef.current = { x: autopilotTarget.x, z: autopilotTarget.z };
    }
  }, [autopilotTarget]);

  const toyStateRef = useRef<TownInteractiveState>({
    stabilizationActive,
    dispenseStep,
    droneBoost: droneBoostToy,
    padPulse: [0, 0, 0, 0, 0, 0, 0, 0],
  });

  useEffect(() => {
    toyStateRef.current.stabilizationActive = stabilizationActive;
  }, [stabilizationActive]);

  useEffect(() => {
    toyStateRef.current.dispenseStep = dispenseStep;
  }, [dispenseStep]);

  useEffect(() => {
    toyStateRef.current.droneBoost = droneBoostToy;
  }, [droneBoostToy]);

  useEffect(() => {
    if (externalPadTrigger) {
      toyStateRef.current.padPulse[externalPadTrigger.index % 8] = 1;
    }
  }, [externalPadTrigger]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    const skyColor = 0x080a0f;
    scene.background = new THREE.Color(skyColor);
    scene.fog = new THREE.FogExp2(skyColor, 0.0085);

    const camera = new THREE.PerspectiveCamera(48, width / height, 0.2, 320);
    camera.position.set(0, 22, 38);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    // --- STARRY TBILISI NIGHT SKY ---
    const starCount = 520;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const r = 110 + Math.random() * 100;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI * 0.48;
      starPos[i * 3] = Math.cos(theta) * Math.cos(phi) * r;
      starPos[i * 3 + 1] = Math.sin(phi) * r + 12;
      starPos[i * 3 + 2] = Math.sin(theta) * Math.cos(phi) * r;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    const stars = new THREE.Points(
      starGeo,
      new THREE.PointsMaterial({ color: 0xf0eadc, size: 0.52, transparent: true, opacity: 0.8 })
    );
    scene.add(stars);

    // --- NIGHT LIGHTING ---
    const hemi = new THREE.HemisphereLight(0x7c97d1, 0x10131a, 0.82);
    scene.add(hemi);

    const moon = new THREE.DirectionalLight(0xffcb8a, 1.5);
    moon.position.set(35, 55, 30);
    moon.castShadow = true;
    moon.shadow.mapSize.set(2048, 2048);
    moon.shadow.camera.left = -65;
    moon.shadow.camera.right = 65;
    moon.shadow.camera.top = 65;
    moon.shadow.camera.bottom = -65;
    scene.add(moon);

    // --- CONTINUOUS EXPANSIVE DARK NIGHT TERRAIN ---
    const terrain = new THREE.Mesh(
      new THREE.PlaneGeometry(320, 320),
      new THREE.MeshStandardMaterial({ color: 0x0e1118, roughness: 0.92, metalness: 0.05 })
    );
    terrain.rotation.x = -Math.PI / 2;
    terrain.receiveShadow = true;
    scene.add(terrain);

    const grid = new THREE.GridHelper(130, 52, 0x242a38, 0x151923);
    grid.position.y = 0.01;
    scene.add(grid);

    // Distant low-poly Tbilisi night hills
    const hillMat = new THREE.MeshStandardMaterial({ color: 0x121621, roughness: 0.95 });
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * Math.PI * 2;
      const dist = 74 + (i % 3) * 10;
      const h = 10 + (i % 4) * 5.5;
      const hill = new THREE.Mesh(new THREE.ConeGeometry(16 + (i % 3) * 4, h, 6), hillMat);
      hill.position.set(Math.cos(a) * dist, h / 2 - 1, Math.sin(a) * dist);
      scene.add(hill);
    }

    // Outer scenic cypress trees — kept well clear of all highway signs and town footprints
    const treeMat = new THREE.MeshStandardMaterial({ color: 0x164232, roughness: 0.88 });
    const treeSpots: Array<[number, number]> = [
      [-10, -34], [-28, -36], [-48, -18], [-50, 6], [-46, 26],
      [-14, 24], [14, -34], [34, -24], [48, -18], [48, 12],
      [34, 24], [14, 24],
    ];
    treeSpots.forEach(([tx, tz]) => {
      const tree = new THREE.Mesh(new THREE.ConeGeometry(0.95, 3.4, 7), treeMat);
      tree.position.set(tx, 1.7, tz);
      tree.castShadow = true;
      scene.add(tree);
    });

    const clickPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(130, 130),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    clickPlane.rotation.x = -Math.PI / 2;
    clickPlane.position.y = 0.05;
    scene.add(clickPlane);

    const waypointRing = new THREE.Mesh(
      new THREE.RingGeometry(0.75, 1.15, 32),
      new THREE.MeshBasicMaterial({ color: 0xeb5838, side: THREE.DoubleSide, transparent: true, opacity: 0.9 })
    );
    waypointRing.rotation.x = -Math.PI / 2;
    waypointRing.position.y = 0.1;
    waypointRing.visible = false;
    scene.add(waypointRing);

    // --- SEPARATED HIGHWAYS + SLEEK GROUND-PAINTED HIGHWAY STENCILS ---
    SOFTWARE_ROADS.forEach((pts) => scene.add(createRoadGroup(pts, 0x2ec28b, 2.5)));
    HARDWARE_ROADS.forEach((pts) => scene.add(createRoadGroup(pts, 0xe4a94f, 2.5)));
    scene.add(createRoadGroup(ENGINE_ROAD, 0x2ec28b, 2.1));

    // Future road + future ground stencil stay HIDDEN until all 8 projects are explored!
    const futureRoadGroup = createRoadGroup(FUTURE_ROAD, 0xeb5838, 2.3);
    const futureGroundMark = makeGroundHighwayMark('FUTURE ↓', '#eb5838');
    futureGroundMark.position.set(2.0, 0.09, 13.5);
    futureRoadGroup.add(futureGroundMark);
    futureRoadGroup.visible = futureUnlockedRef.current;
    scene.add(futureRoadGroup);

    // Clean flat glowing painted road markings in wide-open entry lanes (zero trees nearby!)
    const swMark = makeGroundHighwayMark('← SOFTWARE', '#2ec28b');
    swMark.position.set(-10.5, 0.1, -3.5);
    scene.add(swMark);

    const hwMark = makeGroundHighwayMark('HARDWARE →', '#e4a94f');
    hwMark.position.set(11.0, 0.1, -2.5);
    scene.add(hwMark);

    // --- CENTER LANDMARK: TBILISI ANDZA AT (0, 0) ---
    const andza = new THREE.Group();
    const plazaDisc = new THREE.Mesh(
      new THREE.CylinderGeometry(5.6, 6.0, 0.28, 32),
      new THREE.MeshStandardMaterial({ color: 0x1a1e28, roughness: 0.75 })
    );
    plazaDisc.position.y = 0.14;
    plazaDisc.receiveShadow = true;
    andza.add(plazaDisc);

    const plazaRing = new THREE.Mesh(
      new THREE.RingGeometry(5.6, 6.0, 48),
      new THREE.MeshBasicMaterial({ color: 0xeb5838, side: THREE.DoubleSide, transparent: true, opacity: 0.75 })
    );
    plazaRing.rotation.x = -Math.PI / 2;
    plazaRing.position.y = 0.29;
    andza.add(plazaRing);

    const steelMat = new THREE.MeshStandardMaterial({ color: 0x2c313d, roughness: 0.38, metalness: 0.7 });
    const redGlow = new THREE.MeshStandardMaterial({
      color: 0xeb5838,
      emissive: 0xeb5838,
      emissiveIntensity: 0.9,
    });
    const whiteGlow = new THREE.MeshStandardMaterial({
      color: 0xf4efe6,
      emissive: 0xf4efe6,
      emissiveIntensity: 0.45,
    });

    for (let seg = 0; seg < 6; seg++) {
      const segMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.45 - seg * 0.05, 0.5 - seg * 0.05, 2.7, 12),
        seg % 2 === 0 ? redGlow : whiteGlow
      );
      segMesh.position.y = 1.6 + seg * 2.7;
      segMesh.castShadow = true;
      andza.add(segMesh);
    }

    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + 0.4;
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.24, 9.2, 8), steelMat);
      leg.position.set(Math.cos(a) * 1.9, 4.0, Math.sin(a) * 1.9);
      leg.rotation.z = Math.cos(a) * 0.36;
      leg.rotation.x = -Math.sin(a) * 0.36;
      leg.castShadow = true;
      andza.add(leg);
    }

    const deckLower = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 1.4, 0.85, 16), redGlow);
    deckLower.position.y = 8.4;
    const deckUpper = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 0.95, 0.6, 16), steelMat);
    deckUpper.position.y = 12.2;
    const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.14, 4.2, 8), whiteGlow);
    spire.position.y = 19.8;
    const beaconBulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.38, 16, 16),
      new THREE.MeshBasicMaterial({ color: 0xff4c29 })
    );
    beaconBulb.position.y = 22.0;

    const andzaLight = new THREE.PointLight(0xeb5838, 6.0, 32);
    andzaLight.position.set(0, 12, 0);
    andza.add(deckLower, deckUpper, spire, beaconBulb, andzaLight);

    const andzaLabel = makeSignSprite('TBILISI ANDZA', '41.7151° N · 44.8271° E · CENTER', '#eb5838');
    andzaLabel.position.set(0, 24.4, 0);
    andza.add(andzaLabel);
    scene.add(andza);

    // --- BUILD ALL 10 MINIATURE PROJECT TOWNS ---
    interface TownRuntime {
      zone: WorldZone;
      container: THREE.Group;
      ringMat: THREE.MeshBasicMaterial;
      built: BuiltTown;
    }
    const towns: TownRuntime[] = [];
    const allInteractiveMeshes: THREE.Object3D[] = [];

    WORLD_ZONES.forEach((zone) => {
      const containerGroup = new THREE.Group();
      containerGroup.position.set(zone.x, 0, zone.z);

      const ringRadius = zone.triggerRadius - 0.8;
      const ringMat = new THREE.MeshBasicMaterial({
        color: zone.accentHex,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.68,
      });
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(ringRadius, ringRadius + 0.36, 48),
        ringMat
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.08;
      containerGroup.add(ring);

      const built = buildTown(zone.id);
      containerGroup.add(built.group);

      if (built.interactiveMeshes) {
        allInteractiveMeshes.push(...built.interactiveMeshes);
      }

      const hexStr = `#${zone.accentHex.toString(16).padStart(6, '0')}`;
      const label = makeSignSprite(
        zone.shortLabel,
        zone.subtitle,
        hexStr,
        zone.scale === 'flagship'
      );
      label.position.set(0, built.labelY, 0);
      containerGroup.add(label);

      // Hide Future town until all 8 projects are explored!
      if (zone.kind === 'next') {
        containerGroup.visible = futureUnlockedRef.current;
      }

      scene.add(containerGroup);
      towns.push({ zone, container: containerGroup, ringMat, built });
    });

    // --- PLAYABLE 3D QUADCOPTER DRONE ---
    const droneGroup = new THREE.Group();
    droneGroup.position.set(0, 2.8, 8.5);
    const dronePivot = new THREE.Group();
    droneGroup.add(dronePivot);

    const droneBody = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 0.24, 0.95),
      new THREE.MeshStandardMaterial({ color: 0x1e2024, roughness: 0.35, metalness: 0.72 })
    );
    droneBody.castShadow = true;
    const dronePcb = new THREE.Mesh(
      new THREE.BoxGeometry(0.75, 0.07, 0.75),
      new THREE.MeshStandardMaterial({ color: 0x2ec28b, emissive: 0x2ec28b, emissiveIntensity: 0.6 })
    );
    dronePcb.position.y = 0.16;
    const droneCanopy = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 0.14, 0.65),
      new THREE.MeshStandardMaterial({ color: 0xeb5838, emissive: 0xeb5838, emissiveIntensity: 0.6 })
    );
    droneCanopy.position.set(0, 0.25, -0.05);
    const noseLed = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.09, 0.09),
      new THREE.MeshBasicMaterial({ color: 0x6dffb3 })
    );
    noseLed.position.set(0, 0.05, -0.5);
    dronePivot.add(droneBody, dronePcb, droneCanopy, noseLed);

    const droneLight = new THREE.PointLight(0xeb5838, 2.5, 14);
    droneLight.position.set(0, -0.4, 0);
    droneGroup.add(droneLight);

    const droneRotors: THREE.Mesh[] = [];
    [Math.PI / 4, (3 * Math.PI) / 4, (5 * Math.PI) / 4, (7 * Math.PI) / 4].forEach((a, idx) => {
      const arm = new THREE.Mesh(
        new THREE.BoxGeometry(1.45, 0.07, 0.12),
        new THREE.MeshStandardMaterial({ color: 0x262930, metalness: 0.65, roughness: 0.4 })
      );
      arm.position.set(Math.cos(a) * 0.72, 0, Math.sin(a) * 0.72);
      arm.rotation.y = -a;
      dronePivot.add(arm);

      const mx = Math.cos(a) * 1.35;
      const mz = Math.sin(a) * 1.35;
      const motor = new THREE.Mesh(
        new THREE.CylinderGeometry(0.15, 0.15, 0.2, 12),
        new THREE.MeshStandardMaterial({ color: 0xe4a94f, metalness: 0.85, roughness: 0.25 })
      );
      motor.position.set(mx, 0.1, mz);
      dronePivot.add(motor);

      const blade = new THREE.Mesh(
        new THREE.BoxGeometry(1.08, 0.025, 0.11),
        new THREE.MeshBasicMaterial({ color: idx < 2 ? 0xeb5838 : 0xf4efe6, transparent: true, opacity: 0.92 })
      );
      blade.position.set(mx, 0.22, mz);
      dronePivot.add(blade);
      droneRotors.push(blade);
    });
    scene.add(droneGroup);

    const droneGroundRing = new THREE.Mesh(
      new THREE.RingGeometry(0.9, 1.12, 28),
      new THREE.MeshBasicMaterial({ color: 0xeb5838, side: THREE.DoubleSide, transparent: true, opacity: 0.72 })
    );
    droneGroundRing.rotation.x = -Math.PI / 2;
    droneGroundRing.position.y = 0.09;
    scene.add(droneGroundRing);

    const trailPool: Array<{ mesh: THREE.Mesh; life: number }> = [];
    const trailGeo = new THREE.BoxGeometry(0.22, 0.22, 0.22);
    for (let i = 0; i < 20; i++) {
      const tm = new THREE.Mesh(
        trailGeo,
        new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xeb5838 : 0xe4a94f, transparent: true, opacity: 0 })
      );
      tm.visible = false;
      scene.add(tm);
      trailPool.push({ mesh: tm, life: 0 });
    }
    let trailCursor = 0;

    // --- INPUTS ---
    const keys = new Set<string>();
    let spinning = false;
    let spinAngle = 0;

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      const k = e.key.toLowerCase();
      if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' ', 'shift'].includes(k)) {
        keys.add(k);
        if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
          autopilotRef.current = null;
        }
      }
      if (k === 'c' && modeRef.current === 'playing' && !spinning) {
        spinning = true;
        spinAngle = 0;
        callbacksRef.current.onBarrelRoll();
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keys.delete(e.key.toLowerCase());
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const onCanvasClick = (e: MouseEvent) => {
      if (modeRef.current !== 'playing') return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);

      const padHits = raycaster.intersectObjects(allInteractiveMeshes, false);
      if (padHits.length > 0) {
        const padIndex = padHits[0].object.userData?.padIndex;
        if (typeof padIndex === 'number') {
          toyStateRef.current.padPulse[padIndex] = 1;
          callbacksRef.current.onPadClick(padIndex);
          return;
        }
      }

      const groundHits = raycaster.intersectObject(clickPlane, false);
      if (groundHits.length > 0) {
        const pt = groundHits[0].point;
        autopilotRef.current = { x: pt.x, z: pt.z };
      }
    };
    renderer.domElement.addEventListener('click', onCanvasClick);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    // --- ANIMATION LOOP ---
    let vx = 0;
    let vz = 0;
    let heading = 0;
    let activeZoneId: string | null = null;
    let telemetryTimer = 0;
    let trailTimer = 0;
    let rafId = 0;
    const clock = new THREE.Clock();

    const tick = () => {
      rafId = requestAnimationFrame(tick);
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;

      for (let i = 0; i < 8; i++) {
        toyStateRef.current.padPulse[i] = Math.max(0, toyStateRef.current.padPulse[i] - dt * 3.6);
      }

      beaconBulb.scale.setScalar(0.85 + Math.sin(t * 4.2) * 0.32);
      stars.rotation.y = t * 0.005;

      // Dynamically reveal Future Road & Future Portal once unlocked!
      futureRoadGroup.visible = futureUnlockedRef.current;

      towns.forEach((tn) => {
        if (tn.zone.kind === 'next') {
          tn.container.visible = futureUnlockedRef.current;
          if (!futureUnlockedRef.current) return;
        }
        tn.built.update(t, dt, toyStateRef.current);
        const isDiscovered = discoveredRef.current.has(tn.zone.id);
        tn.ringMat.color.setHex(isDiscovered ? 0x2ec28b : tn.zone.accentHex);
        tn.ringMat.opacity = 0.45 + Math.sin(t * 2.8 + tn.zone.x) * 0.22;
      });

      let inputX = 0;
      let inputZ = 0;
      const boosting = modeRef.current === 'playing' && (keys.has(' ') || keys.has('shift'));

      if (modeRef.current === 'playing') {
        if (keys.has('w') || keys.has('arrowup')) inputZ -= 1;
        if (keys.has('s') || keys.has('arrowdown')) inputZ += 1;
        if (keys.has('a') || keys.has('arrowleft')) inputX -= 1;
        if (keys.has('d') || keys.has('arrowright')) inputX += 1;

        if (inputX === 0 && inputZ === 0 && autopilotRef.current) {
          const dx = autopilotRef.current.x - droneGroup.position.x;
          const dz = autopilotRef.current.z - droneGroup.position.z;
          const dist = Math.hypot(dx, dz);
          waypointRing.visible = true;
          waypointRing.position.set(autopilotRef.current.x, 0.1, autopilotRef.current.z);
          waypointRing.scale.setScalar(0.9 + Math.sin(t * 6) * 0.14);

          if (dist < 1.3) {
            autopilotRef.current = null;
            waypointRing.visible = false;
          } else {
            inputX = dx / dist;
            inputZ = dz / dist;
          }
        } else {
          waypointRing.visible = false;
        }
      }

      const len = Math.hypot(inputX, inputZ);
      if (len > 0.01) {
        inputX /= len;
        inputZ /= len;
      }

      const accel = boosting ? 54 : 30;
      const maxSpeed = boosting ? 26 : 15;
      vx += inputX * accel * dt;
      vz += inputZ * accel * dt;

      const drag = Math.exp(-3.3 * dt);
      vx *= drag;
      vz *= drag;

      const speed = Math.hypot(vx, vz);
      if (speed > maxSpeed) {
        vx = (vx / speed) * maxSpeed;
        vz = (vz / speed) * maxSpeed;
      }

      droneGroup.position.x = THREE.MathUtils.clamp(droneGroup.position.x + vx * dt, -56, 56);
      droneGroup.position.z = THREE.MathUtils.clamp(droneGroup.position.z + vz * dt, -52, 52);

      droneGroup.position.y = 2.8 + Math.sin(t * 3.4) * 0.18 + (boosting ? 0.35 : 0);
      if (speed > 0.35) {
        const targetHeading = Math.atan2(-vx, -vz);
        let diff = targetHeading - heading;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        heading += diff * Math.min(1, dt * 8.5);
      }

      if (spinning) {
        spinAngle += dt * Math.PI * 4.5;
        if (spinAngle >= Math.PI * 2) {
          spinAngle = 0;
          spinning = false;
        }
      }

      droneGroup.rotation.y = heading;
      const forwardSpeed = -Math.sin(heading) * vx - Math.cos(heading) * vz;
      const sideSpeed = Math.cos(heading) * vx - Math.sin(heading) * vz;
      dronePivot.rotation.x = THREE.MathUtils.clamp(-forwardSpeed * 0.028, -0.4, 0.4);
      dronePivot.rotation.z = THREE.MathUtils.clamp(-sideSpeed * 0.028, -0.4, 0.4) + spinAngle;

      const rotorSpeed = 22 + speed * 2.4 + (boosting ? 20 : 0);
      droneRotors.forEach((r, idx) => {
        r.rotation.y += (idx % 2 === 0 ? 1 : -1) * rotorSpeed * dt;
      });
      droneGroundRing.position.set(droneGroup.position.x, 0.09, droneGroup.position.z);

      trailTimer += dt;
      if (modeRef.current === 'playing' && boosting && trailTimer > 0.032) {
        trailTimer = 0;
        const item = trailPool[trailCursor % trailPool.length];
        trailCursor++;
        item.life = 1;
        item.mesh.visible = true;
        item.mesh.position.set(
          droneGroup.position.x + (Math.random() - 0.5) * 0.35,
          droneGroup.position.y - 0.12,
          droneGroup.position.z + (Math.random() - 0.5) * 0.35
        );
      }
      trailPool.forEach((item) => {
        if (item.life > 0) {
          item.life = Math.max(0, item.life - dt * 3.0);
          item.mesh.scale.setScalar(item.life * 1.1);
          (item.mesh.material as THREE.MeshBasicMaterial).opacity = item.life * 0.85;
          if (item.life <= 0) item.mesh.visible = false;
        }
      });

      // --- TOWN PROXIMITY DETECTION (Future locked until all 8 projects explored!) ---
      if (modeRef.current === 'playing') {
        let closest: WorldZone | null = null;
        let bestRatio = 1.0;
        for (const z of WORLD_ZONES) {
          if (z.kind === 'next' && !futureUnlockedRef.current) continue;
          const d = Math.hypot(droneGroup.position.x - z.x, droneGroup.position.z - z.z);
          if (d < z.triggerRadius && d / z.triggerRadius < bestRatio) {
            bestRatio = d / z.triggerRadius;
            closest = z;
          }
        }
        const nextId = closest ? closest.id : null;
        if (nextId !== activeZoneId) {
          activeZoneId = nextId;
          callbacksRef.current.onEnterZone(closest);
        }
      }

      // --- CAMERA ---
      if (modeRef.current === 'title') {
        const orbitAngle = t * 0.12;
        camera.position.set(Math.cos(orbitAngle) * 44, 22, Math.sin(orbitAngle) * 44);
        camera.lookAt(0, 5.5, -4);
      } else {
        const targetFov = boosting ? 56 : 48;
        if (Math.abs(camera.fov - targetFov) > 0.1) {
          camera.fov += (targetFov - camera.fov) * Math.min(1, dt * 6.5);
          camera.updateProjectionMatrix();
        }
        const desiredX = droneGroup.position.x;
        const desiredY = 14.2 + (boosting ? 1.0 : 0);
        const desiredZ = droneGroup.position.z + 18.2;
        camera.position.x += (desiredX - camera.position.x) * Math.min(1, dt * 4.5);
        camera.position.y += (desiredY - camera.position.y) * Math.min(1, dt * 4.5);
        camera.position.z += (desiredZ - camera.position.z) * Math.min(1, dt * 4.5);
        camera.lookAt(droneGroup.position.x, 2.0, droneGroup.position.z - 2.0);
      }

      telemetryTimer += dt;
      if (telemetryTimer > 0.05) {
        telemetryTimer = 0;
        callbacksRef.current.onTelemetry({
          x: droneGroup.position.x,
          z: droneGroup.position.z,
          heading,
          speed,
          boosting,
        });
      }

      renderer.render(scene, camera);
    };

    tick();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('click', onCanvasClick);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      style={{
        position: 'fixed',
        inset: 0,
        width: '100vw',
        height: '100vh',
        overflow: 'hidden',
        zIndex: 1,
      }}
    />
  );
};
