import * as THREE from 'three';

export interface TownInteractiveState {
  stabilizationActive: boolean;
  dispenseStep: number;
  droneBoost: boolean;
  padPulse: number[];
}

export interface BuiltTown {
  group: THREE.Group;
  labelY: number;
  update: (time: number, dt: number, state: TownInteractiveState) => void;
  interactiveMeshes?: THREE.Object3D[];
}

function makeMats() {
  return {
    darkWall: new THREE.MeshStandardMaterial({ color: 0x1d212b, roughness: 0.72, metalness: 0.2 }),
    stone: new THREE.MeshStandardMaterial({ color: 0x2d313d, roughness: 0.8, metalness: 0.1 }),
    warmStone: new THREE.MeshStandardMaterial({ color: 0xc9b99c, roughness: 0.72, metalness: 0.08 }),
    terracotta: new THREE.MeshStandardMaterial({ color: 0xb84a2e, roughness: 0.7 }),
    accent: new THREE.MeshStandardMaterial({
      color: 0xeb5838,
      emissive: 0xeb5838,
      emissiveIntensity: 0.65,
      roughness: 0.3,
    }),
    brass: new THREE.MeshStandardMaterial({
      color: 0xe4a94f,
      emissive: 0xe4a94f,
      emissiveIntensity: 0.25,
      roughness: 0.28,
      metalness: 0.78,
    }),
    emerald: new THREE.MeshStandardMaterial({
      color: 0x2ec28b,
      emissive: 0x2ec28b,
      emissiveIntensity: 0.55,
      roughness: 0.35,
    }),
    cyan: new THREE.MeshStandardMaterial({
      color: 0x3fa7ff,
      emissive: 0x3fa7ff,
      emissiveIntensity: 0.6,
      roughness: 0.25,
    }),
    warmWindow: new THREE.MeshBasicMaterial({ color: 0xffd27d }),
    whiteLine: new THREE.MeshBasicMaterial({ color: 0xf4efe6 }),
    wood: new THREE.MeshStandardMaterial({ color: 0x73492b, roughness: 0.88 }),
    soil: new THREE.MeshStandardMaterial({ color: 0x2d1f16, roughness: 0.95 }),
    leaf: new THREE.MeshStandardMaterial({ color: 0x2b7a48, roughness: 0.75 }),
    tomato: new THREE.MeshStandardMaterial({
      color: 0xe83324,
      emissive: 0x8a150b,
      emissiveIntensity: 0.35,
      roughness: 0.25,
    }),
    turf: new THREE.MeshStandardMaterial({ color: 0x1a6b42, roughness: 0.85 }),
    glass: new THREE.MeshPhysicalMaterial({
      color: 0xaad8ff,
      roughness: 0.12,
      metalness: 0.05,
      transparent: true,
      opacity: 0.34,
    }),
  };
}

export function buildTown(zoneId: string): BuiltTown {
  const m = makeMats();
  const group = new THREE.Group();

  // =========================================================================
  // 1. SHENIUNI — HUGE FLAGSHIP UNIVERSITY CAMPUS
  // =========================================================================
  if (zoneId === 'sheniuni') {
    // Grand paved campus courtyard
    const courtyard = new THREE.Mesh(new THREE.BoxGeometry(17.5, 0.36, 16.5), m.stone);
    courtyard.position.y = 0.18;
    courtyard.receiveShadow = true;
    group.add(courtyard);

    // Main Classical University Hall
    const mainHall = new THREE.Mesh(new THREE.BoxGeometry(10.5, 4.6, 5.2), m.warmStone);
    mainHall.position.set(0, 2.65, -3.4);
    mainHall.castShadow = true;
    mainHall.receiveShadow = true;
    group.add(mainHall);

    // Pitched terracotta roof + front triangular pediment
    const roof = new THREE.Mesh(new THREE.BoxGeometry(11.1, 0.45, 5.8), m.terracotta);
    roof.position.set(0, 5.1, -3.4);
    group.add(roof);

    const pediment = new THREE.Mesh(new THREE.ConeGeometry(3.4, 1.8, 4), m.terracotta);
    pediment.position.set(0, 6.0, -1.6);
    pediment.rotation.y = Math.PI / 4;
    pediment.scale.set(1.4, 1, 0.45);
    group.add(pediment);

    // 6 Tall Classical Front Columns
    for (let i = 0; i < 6; i++) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 4.2, 10), m.whiteLine);
      col.position.set(-3.75 + i * 1.5, 2.45, -0.55);
      col.castShadow = true;
      group.add(col);
    }

    // Grand Front Steps
    for (let s = 0; s < 3; s++) {
      const step = new THREE.Mesh(new THREE.BoxGeometry(7.5 + s * 0.6, 0.18, 0.55), m.stone);
      step.position.set(0, 0.42 + (2 - s) * 0.18, 0.15 + s * 0.45);
      group.add(step);
    }

    // Glowing University Windows (2 rows)
    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 5; col++) {
        const win = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 1.05), m.warmWindow);
        win.position.set(-3.4 + col * 1.7, 2.0 + row * 1.65, -0.78);
        group.add(win);
      }
    }

    // Central Clock & Dome Tower on Roof
    const clockBase = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.6, 2.4), m.warmStone);
    clockBase.position.set(0, 6.4, -3.4);
    const clockFace = new THREE.Mesh(new THREE.CircleGeometry(0.68, 20), m.warmWindow);
    clockFace.position.set(0, 6.7, -2.18);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(1.3, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2), m.brass);
    dome.position.set(0, 7.65, -3.4);
    const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.12, 1.8, 8), m.accent);
    spire.position.set(0, 9.6, -3.4);
    group.add(clockBase, clockFace, dome, spire);

    // Two Academic Side Wings
    [-6.2, 6.2].forEach((wx) => {
      const wing = new THREE.Mesh(new THREE.BoxGeometry(3.2, 3.1, 6.4), m.darkWall);
      wing.position.set(wx, 1.9, 1.6);
      wing.castShadow = true;
      group.add(wing);

      const wingRoof = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.25, 6.6), m.terracotta);
      wingRoof.position.set(wx, 3.55, 1.6);
      group.add(wingRoof);

      for (let w = 0; w < 3; w++) {
        const win = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.85), m.warmWindow);
        win.position.set(wx > 0 ? wx - 1.62 : wx + 1.62, 2.0, -0.2 + w * 1.8);
        win.rotation.y = wx > 0 ? -Math.PI / 2 : Math.PI / 2;
        group.add(win);
      }
    });

    // Central Campus Fountain / Admissions Beacon
    const fountainBase = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.7, 0.45, 16), m.stone);
    fountainBase.position.set(0, 0.58, 3.8);
    const fountainWater = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 0.5, 16), m.cyan);
    fountainWater.position.set(0, 0.62, 3.8);
    const beaconCrystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.6, 0), m.accent);
    beaconCrystal.position.set(0, 1.8, 3.8);
    group.add(fountainBase, fountainWater, beaconCrystal);

    // 4 Warm Campus Streetlamps + 4 Trees
    [
      [-3.2, 5.8],
      [3.2, 5.8],
      [-3.2, 1.6],
      [3.2, 1.6],
    ].forEach(([lx, lz]) => {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 2.4, 8), m.darkWall);
      pole.position.set(lx, 1.55, lz);
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), m.warmWindow);
      lamp.position.set(lx, 2.8, lz);
      group.add(pole, lamp);
    });

    [
      [-6.8, -4.8],
      [6.8, -4.8],
      [-6.8, 6.2],
      [6.8, 6.2],
    ].forEach(([tx, tz]) => {
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 1.2, 6), m.wood);
      trunk.position.set(tx, 0.95, tz);
      const foliage = new THREE.Mesh(new THREE.DodecahedronGeometry(0.95, 0), m.leaf);
      foliage.position.set(tx, 2.1, tz);
      foliage.castShadow = true;
      group.add(trunk, foliage);
    });

    // Campus warm light
    const campusLight = new THREE.PointLight(0xffbe6b, 5.5, 24);
    campusLight.position.set(0, 6.5, 3.5);
    group.add(campusLight);

    // Tiny luminous student activity orbs walking the quad
    const students: Array<{ mesh: THREE.Mesh; angle: number; r: number; speed: number }> = [];
    for (let i = 0; i < 10; i++) {
      const s = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), i % 2 === 0 ? m.accent : m.emerald);
      group.add(s);
      students.push({ mesh: s, angle: (i / 10) * Math.PI * 2, r: 2.3 + (i % 3) * 0.9, speed: 0.45 + (i % 4) * 0.15 });
    }

    return {
      group,
      labelY: 11.4,
      update: (t) => {
        beaconCrystal.rotation.y = t * 1.4;
        beaconCrystal.position.y = 1.8 + Math.sin(t * 2.5) * 0.2;
        students.forEach((s) => {
          const a = t * s.speed + s.angle;
          s.mesh.position.set(Math.cos(a) * s.r, 0.72, 3.8 + Math.sin(a) * s.r);
        });
      },
    };
  }

  // =========================================================================
  // 2. DARGE — ACTUAL TOMATO GARDEN & GLOWING GREENHOUSE
  // =========================================================================
  if (zoneId === 'darge') {
    const plot = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.28, 10.4), m.turf);
    plot.position.y = 0.14;
    plot.receiveShadow = true;
    group.add(plot);

    // Wooden Fence Perimeter (leaving front gate open)
    const addFence = (x: number, z: number, len: number, rotY = 0) => {
      const rail1 = new THREE.Mesh(new THREE.BoxGeometry(len, 0.1, 0.1), m.wood);
      rail1.position.set(x, 0.85, z);
      rail1.rotation.y = rotY;
      const rail2 = new THREE.Mesh(new THREE.BoxGeometry(len, 0.1, 0.1), m.wood);
      rail2.position.set(x, 0.48, z);
      rail2.rotation.y = rotY;
      group.add(rail1, rail2);
    };
    addFence(0, -5.0, 10.4, 0);
    addFence(-5.2, 0, 10.0, Math.PI / 2);
    addFence(5.2, 0, 10.0, Math.PI / 2);
    addFence(-3.3, 5.0, 3.8, 0);
    addFence(3.3, 5.0, 3.8, 0);

    // Corner fence posts
    [
      [-5.2, -5],
      [5.2, -5],
      [-5.2, 5],
      [5.2, 5],
      [-1.4, 5],
      [1.4, 5],
    ].forEach(([px, pz]) => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.15, 0.22), m.wood);
      post.position.set(px, 0.58, pz);
      group.add(post);
    });

    // 3 Dark Soil Garden Beds packed with Green Tomato Plants & Bright Red Tomatoes!
    const plants: THREE.Group[] = [];
    const bedCoords = [
      [-2.5, 2.2],
      [2.5, 2.2],
      [-2.5, -1.2],
    ];
    bedCoords.forEach(([bx, bz]) => {
      const border = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.34, 2.3), m.wood);
      border.position.set(bx, 0.32, bz);
      const dirt = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.38, 2.0), m.soil);
      dirt.position.set(bx, 0.34, bz);
      group.add(border, dirt);

      // 4 Tomato bushes per bed
      for (let gx = -1; gx <= 1; gx += 2) {
        for (let gz = -1; gz <= 1; gz += 2) {
          const bush = new THREE.Group();
          bush.position.set(bx + gx * 0.85, 0.52, bz + gz * 0.48);

          // Wooden tomato stake + leafy stem
          const stake = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.45, 6), m.wood);
          stake.position.y = 0.72;
          const foliage1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.45, 0), m.leaf);
          foliage1.position.set(0, 0.65, 0);
          const foliage2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.35, 0), m.leaf);
          foliage2.position.set(0.12, 1.1, -0.05);
          bush.add(stake, foliage1, foliage2);

          // 3 Bright Red Tomatoes hanging on each plant!
          [
            [0.28, 0.62, 0.24],
            [-0.25, 0.88, 0.22],
            [0.14, 1.08, -0.26],
          ].forEach(([tx, ty, tz]) => {
            const tomato = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), m.tomato);
            tomato.position.set(tx, ty, tz);
            bush.add(tomato);
          });

          group.add(bush);
          plants.push(bush);
        }
      }
    });

    // Cozy Glowing Glass Greenhouse in Back-Right Corner
    const ghFrame = new THREE.Mesh(new THREE.BoxGeometry(4.0, 2.5, 3.6), m.glass);
    ghFrame.position.set(2.4, 1.5, -2.2);
    const ghRoof = new THREE.Mesh(new THREE.ConeGeometry(2.75, 1.3, 4), m.glass);
    ghRoof.position.set(2.4, 3.35, -2.2);
    ghRoof.rotation.y = Math.PI / 4;
    const growLamp = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.14, 0.5), m.warmWindow);
    growLamp.position.set(2.4, 2.55, -2.2);
    const ghLight = new THREE.PointLight(0xffd27d, 3.6, 14);
    ghLight.position.set(2.4, 2.2, -2.2);
    group.add(ghFrame, ghRoof, growLamp, ghLight);

    // Interior seedlings inside greenhouse
    for (let i = 0; i < 3; i++) {
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.35, 8), m.terracotta);
      pot.position.set(1.4 + i * 1.0, 0.5, -2.2);
      const sprout = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.65, 6), m.emerald);
      sprout.position.set(1.4 + i * 1.0, 0.95, -2.2);
      group.add(pot, sprout);
    }

    return {
      group,
      labelY: 5.8,
      update: (t) => {
        plants.forEach((p, i) => {
          p.rotation.z = Math.sin(t * 2.1 + i * 0.7) * 0.06;
        });
      },
    };
  }

  // =========================================================================
  // 3. OCHOPINTRE — NEON MUSIC STUDIO & LIVE BEAT STAGE
  // =========================================================================
  if (zoneId === 'ochopintre') {
    const stage = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.45, 10.6), m.darkWall);
    stage.position.y = 0.22;
    stage.receiveShadow = true;
    group.add(stage);

    // Acoustic Music Studio Building at back
    const studio = new THREE.Mesh(new THREE.BoxGeometry(7.2, 3.6, 4.2), m.darkWall);
    studio.position.set(0, 2.2, -2.4);
    studio.castShadow = true;
    const neonTrim = new THREE.Mesh(new THREE.BoxGeometry(7.4, 0.18, 4.4), m.accent);
    neonTrim.position.set(0, 4.05, -2.4);
    const studioGlass = new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.5, 0.14), m.glass);
    studioGlass.position.set(0, 2.3, -0.26);
    group.add(studio, neonTrim, studioGlass);

    // 2 Giant Flanking Studio Monitor Speakers with Pulsing Woofers!
    const woofers: THREE.Mesh[] = [];
    [-4.5, 4.5].forEach((sx) => {
      const cab = new THREE.Mesh(new THREE.BoxGeometry(2.1, 3.5, 1.9), m.stone);
      cab.position.set(sx, 2.2, -0.5);
      cab.rotation.y = sx < 0 ? 0.25 : -0.25;
      cab.castShadow = true;

      const woofer = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.48, 0.22, 20), m.brass);
      woofer.rotation.x = Math.PI / 2;
      woofer.position.set(0, -0.5, 0.92);
      cab.add(woofer);
      woofers.push(woofer);

      const tweeter = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.28, 0.18, 16), m.accent);
      tweeter.rotation.x = Math.PI / 2;
      tweeter.position.set(0, 0.8, 0.92);
      cab.add(tweeter);

      group.add(cab);
    });

    // 8 Roof Equalizer Light Columns
    const eqBars: THREE.Mesh[] = [];
    for (let i = 0; i < 8; i++) {
      const bar = new THREE.Mesh(
        new THREE.BoxGeometry(0.55, 1.0, 0.4),
        i % 2 === 0 ? m.accent : m.brass
      );
      bar.position.set(-2.65 + i * 0.76, 4.7, -2.4);
      group.add(bar);
      eqBars.push(bar);
    }

    // Outdoor Live Beat-Pad Console with 4 Clickable Glowing Pads
    const booth = new THREE.Mesh(new THREE.BoxGeometry(4.4, 1.15, 2.1), m.stone);
    booth.position.set(0, 1.0, 2.6);
    group.add(booth);

    const interactiveMeshes: THREE.Object3D[] = [];
    const pads: Array<{ mesh: THREE.Mesh; mat: THREE.MeshStandardMaterial }> = [];
    const padColors = [0xeb5838, 0xe4a94f, 0x2ec28b, 0x3fa7ff];
    for (let i = 0; i < 4; i++) {
      const padMat = new THREE.MeshStandardMaterial({
        color: padColors[i],
        emissive: padColors[i],
        emissiveIntensity: 0.45,
        roughness: 0.25,
      });
      const pad = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.22, 0.95), padMat);
      pad.position.set(-1.45 + i * 0.96, 1.68, 2.6);
      pad.userData = { padIndex: i };
      group.add(pad);
      pads.push({ mesh: pad, mat: padMat });
      interactiveMeshes.push(pad);
    }

    const studioLight = new THREE.PointLight(0xe4a94f, 4.5, 20);
    studioLight.position.set(0, 5.2, 2.5);
    group.add(studioLight);

    return {
      group,
      labelY: 7.4,
      interactiveMeshes,
      update: (t, _dt, state) => {
        const beat = Math.pow(Math.max(0, Math.sin(t * 5.2)), 4);
        woofers.forEach((w) => {
          const s = 1 + beat * 0.14;
          w.scale.set(s, 1, s);
        });
        pads.forEach((p, idx) => {
          const pulse = state.padPulse[idx] || 0;
          p.mesh.position.y = 1.68 - pulse * 0.1;
          p.mat.emissiveIntensity = 0.45 + pulse * 1.4;
        });
        eqBars.forEach((b, idx) => {
          const pulse = state.padPulse[idx % 4] || 0;
          const h = 0.5 + Math.abs(Math.sin(t * 4.2 + idx * 0.65)) * 1.4 + pulse * 1.8;
          b.scale.y = h;
          b.position.y = 4.2 + h * 0.5;
        });
      },
    };
  }

  // =========================================================================
  // 4. BLACK LION — COMPACT NIGHT-LIT RUGBY FIELD
  // =========================================================================
  if (zoneId === 'blacklion') {
    const pitch = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.24, 5.6), m.turf);
    pitch.position.y = 0.12;
    pitch.receiveShadow = true;
    group.add(pitch);

    // Crisp White Rugby Pitch Markings
    const midLine = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.04, 5.1), m.whiteLine);
    midLine.position.set(0, 0.26, 0);
    const tryL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.04, 5.1), m.whiteLine);
    tryL.position.set(-3.1, 0.26, 0);
    const tryR = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.04, 5.1), m.whiteLine);
    tryR.position.set(3.1, 0.26, 0);
    group.add(midLine, tryL, tryR);

    // Miniature Rugby Ball on Kickoff Spot
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), m.whiteLine);
    ball.scale.set(1.45, 0.85, 0.85);
    ball.position.set(0, 0.45, 0);
    group.add(ball);

    // Authentic H-Shaped Rugby Goalposts at Both Ends
    [-3.1, 3.1].forEach((gx) => {
      const post1 = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.4, 8), m.whiteLine);
      post1.position.set(gx, 1.45, -0.68);
      const post2 = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.4, 8), m.whiteLine);
      post2.position.set(gx, 1.45, 0.68);
      const crossbar = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.4, 8), m.whiteLine);
      crossbar.rotation.x = Math.PI / 2;
      crossbar.position.set(gx, 1.12, 0);
      group.add(post1, post2, crossbar);
    });

    // Small Club Sideline Bench Bleacher (Obsidian & Gold)
    const bench = new THREE.Mesh(new THREE.BoxGeometry(6.2, 1.0, 1.15), m.darkWall);
    bench.position.set(0, 0.52, -3.55);
    const goldTrim = new THREE.Mesh(new THREE.BoxGeometry(6.3, 0.14, 1.22), m.brass);
    goldTrim.position.set(0, 1.06, -3.55);
    group.add(bench, goldTrim);

    // 4 Corner Pitch Floodlight Poles
    [
      [-4.2, -2.9],
      [4.2, -2.9],
      [-4.2, 2.9],
      [4.2, 2.9],
    ].forEach(([fx, fz]) => {
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 3.6, 8), m.stone);
      mast.position.set(fx, 1.8, fz);
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.4, 0.2), m.warmWindow);
      head.position.set(fx, 3.65, fz);
      head.lookAt(0, 0, 0);
      group.add(mast, head);
    });

    const fieldLight = new THREE.PointLight(0xfff1d0, 3.6, 16);
    fieldLight.position.set(0, 4.8, 0);
    group.add(fieldLight);

    return {
      group,
      labelY: 5.4,
      update: () => {},
    };
  }

  // =========================================================================
  // 5. CHEMIUNI — SMALL PROTOTYPE KIOSK (Intentionally Compact!)
  // =========================================================================
  if (zoneId === 'chemiuni') {
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.8, 0.24, 8), m.stone);
    pad.position.y = 0.12;
    group.add(pad);

    const kiosk = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.1, 1.8), m.darkWall);
    kiosk.position.set(0, 1.25, 0);
    kiosk.castShadow = true;
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.95), m.emerald);
    screen.position.set(0, 1.45, 0.92);
    const awning = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.18, 2.4), m.emerald);
    awning.position.set(0, 2.4, 0.15);
    awning.rotation.x = 0.14;
    const compass = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 0), m.brass);
    compass.position.set(0, 3.2, 0);
    group.add(kiosk, screen, awning, compass);

    return {
      group,
      labelY: 4.8,
      update: (t) => {
        compass.rotation.y = t * 1.6;
        compass.position.y = 3.2 + Math.sin(t * 2.4) * 0.14;
      },
    };
  }

  // =========================================================================
  // 6. SMART PILL DISPENSER — BIG HEALTH-TECH AUTOMATION LAB & PHARMACY
  // =========================================================================
  if (zoneId === 'dispenser') {
    const plaza = new THREE.Mesh(new THREE.BoxGeometry(14.5, 0.34, 13.5), m.stone);
    plaza.position.y = 0.17;
    plaza.receiveShadow = true;
    group.add(plaza);

    // Main 2-Story Medical Automation Lab Building
    const labBody = new THREE.Mesh(new THREE.BoxGeometry(10.2, 4.2, 6.2), m.darkWall);
    labBody.position.set(0, 2.4, -2.5);
    labBody.castShadow = true;
    const cyanBand = new THREE.Mesh(new THREE.BoxGeometry(10.4, 0.24, 6.4), m.cyan);
    cyanBand.position.set(0, 4.55, -2.5);
    group.add(labBody, cyanBand);

    // Glass Windows on Lab Facade
    for (let i = 0; i < 4; i++) {
      const win = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 2.4), m.glass);
      win.position.set(-3.3 + i * 2.2, 2.3, 0.62);
      group.add(win);
    }

    // Rotating Glowing Medical Cross (+) on Roof
    const crossGroup = new THREE.Group();
    crossGroup.position.set(0, 6.2, -2.5);
    const barV = new THREE.Mesh(new THREE.BoxGeometry(0.62, 2.1, 0.42), m.emerald);
    const barH = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.62, 0.42), m.emerald);
    crossGroup.add(barV, barH);
    group.add(crossGroup);

    // Giant Glass Atrium showcasing the Rotary 8-Chamber Pill Carousel!
    const atriumGlass = new THREE.Mesh(new THREE.CylinderGeometry(2.85, 2.85, 2.6, 24), m.glass);
    atriumGlass.position.set(-1.8, 1.65, 3.2);
    group.add(atriumGlass);

    const carousel = new THREE.Group();
    carousel.position.set(-1.8, 1.3, 3.2);
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(2.15, 2.15, 0.72, 24), m.warmStone);
    carousel.add(drum);

    const pillColors = [0xeb5838, 0x2ec28b, 0x3fa7ff, 0xe4a94f];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.85, 1.95), m.darkWall);
      fin.position.set(Math.cos(a) * 1.05, 0.14, Math.sin(a) * 1.05);
      fin.rotation.y = -a + Math.PI / 2;
      carousel.add(fin);

      const midA = a + Math.PI / 8;
      const pill = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.2, 0.36, 8, 12),
        new THREE.MeshStandardMaterial({
          color: pillColors[i % pillColors.length],
          emissive: pillColors[i % pillColors.length],
          emissiveIntensity: 0.35,
          roughness: 0.25,
        })
      );
      pill.position.set(Math.cos(midA) * 1.48, 0.42, Math.sin(midA) * 1.48);
      pill.rotation.z = Math.PI / 2;
      pill.rotation.y = midA;
      carousel.add(pill);
    }
    group.add(carousel);

    // Companion Mobile App Display Tower beside the Atrium
    const phoneBody = new THREE.Mesh(new THREE.BoxGeometry(2.1, 3.6, 0.35), m.stone);
    phoneBody.position.set(3.8, 2.15, 3.2);
    phoneBody.rotation.y = -0.3;
    const phoneScreen = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 3.1), m.cyan);
    phoneScreen.position.set(0, 0, 0.19);
    phoneBody.add(phoneScreen);
    group.add(phoneBody);

    const labLight = new THREE.PointLight(0x3fa7ff, 5.2, 22);
    labLight.position.set(0, 5.5, 2.5);
    group.add(labLight);

    let curAngle = 0;
    return {
      group,
      labelY: 8.6,
      update: (t, dt, state) => {
        crossGroup.rotation.y = t * 0.75;
        const target = state.dispenseStep * (Math.PI / 4);
        curAngle += (target - curAngle) * Math.min(1, dt * 8.0);
        carousel.rotation.y = curAngle;
      },
    };
  }

  // =========================================================================
  // 7. CUSTOM DRONE — DRONE HANGAR & HELIPAD RUNWAY
  // =========================================================================
  if (zoneId === 'drone') {
    const tarmac = new THREE.Mesh(new THREE.BoxGeometry(11.2, 0.28, 10.2), m.stone);
    tarmac.position.y = 0.14;
    tarmac.receiveShadow = true;
    group.add(tarmac);

    // Arched Open-Front Maker Hangar
    const hangar = new THREE.Mesh(
      new THREE.CylinderGeometry(3.2, 3.2, 5.2, 16, 1, false, 0, Math.PI),
      m.darkWall
    );
    hangar.rotation.z = Math.PI / 2;
    hangar.rotation.y = Math.PI / 2;
    hangar.position.set(0, 0.3, -2.0);
    hangar.castShadow = true;
    group.add(hangar);

    // Spinning Radar Dish on Hangar Roof
    const radarGroup = new THREE.Group();
    radarGroup.position.set(2.4, 3.5, -2.0);
    const dish = new THREE.Mesh(new THREE.ConeGeometry(0.65, 0.35, 14), m.brass);
    dish.rotation.x = Math.PI / 3;
    radarGroup.add(dish);
    group.add(radarGroup);

    // Illuminated Helipad ('H') + Perimeter Lights
    const heliRing = new THREE.Mesh(
      new THREE.RingGeometry(2.1, 2.4, 32),
      new THREE.MeshBasicMaterial({ color: 0xe4a94f, side: THREE.DoubleSide })
    );
    heliRing.rotation.x = -Math.PI / 2;
    heliRing.position.set(0, 0.3, 2.3);
    group.add(heliRing);

    const hLeft = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.04, 1.8), m.brass);
    hLeft.position.set(-0.65, 0.3, 2.3);
    const hRight = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.04, 1.8), m.brass);
    hRight.position.set(0.65, 0.3, 2.3);
    const hMid = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.04, 0.25), m.brass);
    hMid.position.set(0, 0.3, 2.3);
    group.add(hLeft, hRight, hMid);

    // Test-Bench Quadcopter Hovering Over the Helipad
    const benchDrone = new THREE.Group();
    benchDrone.position.set(0, 1.6, 2.3);
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.2, 0.7), m.accent);
    benchDrone.add(body);
    const rotors: THREE.Mesh[] = [];
    [Math.PI / 4, (3 * Math.PI) / 4, (5 * Math.PI) / 4, (7 * Math.PI) / 4].forEach((a) => {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.06, 0.1), m.darkWall);
      arm.position.set(Math.cos(a) * 0.65, 0, Math.sin(a) * 0.65);
      arm.rotation.y = -a;
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.02, 0.1), m.whiteLine);
      blade.position.set(Math.cos(a) * 1.2, 0.14, Math.sin(a) * 1.2);
      benchDrone.add(arm, blade);
      rotors.push(blade);
    });
    group.add(benchDrone);

    const hangarLight = new THREE.PointLight(0xe4a94f, 4.0, 18);
    hangarLight.position.set(0, 3.8, 1.5);
    group.add(hangarLight);

    return {
      group,
      labelY: 5.8,
      update: (t, dt, state) => {
        radarGroup.rotation.y = t * 1.5;
        const rpm = state.droneBoost ? 36 : 14;
        rotors.forEach((r, idx) => {
          r.rotation.y += (idx % 2 === 0 ? 1 : -1) * rpm * dt;
        });
        benchDrone.position.y = (state.droneBoost ? 2.4 : 1.5) + Math.sin(t * 3.5) * 0.18;
      },
    };
  }

  // =========================================================================
  // 8. ANTI-PARKINSON'S STABILIZER — SMALL COMPACT HACKATHON BENCH
  // =========================================================================
  if (zoneId === 'stabilizer') {
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(2.7, 2.9, 0.26, 8), m.stone);
    pad.position.y = 0.13;
    group.add(pad);

    // Compact Workbench Pedestal
    const bench = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.1, 1.8), m.darkWall);
    bench.position.y = 0.8;
    group.add(bench);

    // Live 3-Axis Active Gyroscopic Gimbal Rig mounted on bench
    const outerRig = new THREE.Group();
    outerRig.position.y = 2.65;
    const outerRing = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.065, 14, 48), m.accent);
    const midRing = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.045, 14, 40), m.brass);
    const innerCore = new THREE.Group();
    const sphere = new THREE.Mesh(new THREE.SphereGeometry(0.42, 20, 20), m.warmStone);
    const horizon = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.03, 10, 36), m.emerald);
    horizon.rotation.x = Math.PI / 2;
    innerCore.add(sphere, horizon);
    outerRig.add(outerRing, midRing, innerCore);
    group.add(outerRig);

    return {
      group,
      labelY: 5.0,
      update: (t, _dt, state) => {
        const tx = Math.sin(t * 24) * 0.2 + Math.cos(t * 17) * 0.09;
        const ty = Math.cos(t * 21) * 0.17;
        const tz = Math.sin(t * 19) * 0.18;
        outerRig.rotation.set(tx, ty, tz);
        midRing.rotation.set(-tx * 0.5, Math.sin(t * 2) * 0.2, -tz * 0.5);
        if (state.stabilizationActive) {
          innerCore.rotation.set(-tx, -ty, -tz);
          horizon.material = m.emerald;
        } else {
          innerCore.rotation.set(tx * 0.35, ty * 0.35, tz * 0.35);
          horizon.material = m.accent;
        }
      },
    };
  }

  // =========================================================================
  // 9. ENGINE ROOM — SKILLWILL & TBC TECHSCHOOL SERVER ACADEMY
  // =========================================================================
  if (zoneId === 'engine') {
    const base = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.3, 8.2), m.stone);
    base.position.y = 0.15;
    group.add(base);

    // 3 Tall Glowing Server Racks (Java/Spring, Python, AI/ML)
    const rackColors = [m.accent, m.emerald, m.cyan];
    const leds: THREE.Mesh[] = [];
    [-2.8, 0, 2.8].forEach((rx, idx) => {
      const rack = new THREE.Mesh(new THREE.BoxGeometry(2.1, 4.4, 2.2), m.darkWall);
      rack.position.set(rx, 2.5, 0);
      rack.castShadow = true;
      group.add(rack);

      for (let row = 0; row < 5; row++) {
        const strip = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.14, 0.08), rackColors[idx]);
        strip.position.set(rx, 1.0 + row * 0.72, 1.12);
        group.add(strip);
        leds.push(strip);
      }
    });

    const engineLight = new THREE.PointLight(0x2ec28b, 4.2, 18);
    engineLight.position.set(0, 4.8, 2.2);
    group.add(engineLight);

    return {
      group,
      labelY: 6.4,
      update: (t) => {
        leds.forEach((l, i) => {
          l.scale.x = 0.65 + Math.abs(Math.sin(t * 3.5 + i * 0.9)) * 0.45;
        });
      },
    };
  }

  // =========================================================================
  // 10. WHAT'S NEXT — FUTURE PORTAL & GLOBAL AI COLLEGE COUNSELOR
  // =========================================================================
  const plaza = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 6.0, 0.34, 24), m.stone);
  plaza.position.y = 0.17;
  group.add(plaza);

  const arch = new THREE.Mesh(new THREE.TorusGeometry(4.0, 0.28, 14, 48, Math.PI), m.accent);
  arch.position.set(0, 0.34, 0);
  const globe = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.85, 2),
    new THREE.MeshStandardMaterial({
      color: 0x3fa7ff,
      emissive: 0x3fa7ff,
      emissiveIntensity: 0.45,
      wireframe: true,
    })
  );
  globe.position.set(0, 2.5, 0);
  const orbitRing = new THREE.Mesh(new THREE.TorusGeometry(2.65, 0.05, 10, 48), m.brass);
  orbitRing.position.set(0, 2.5, 0);
  const portalLight = new THREE.PointLight(0xeb5838, 4.8, 20);
  portalLight.position.set(0, 4.2, 1.5);
  group.add(arch, globe, orbitRing, portalLight);

  return {
    group,
    labelY: 6.4,
    update: (t) => {
      globe.rotation.y = t * 0.55;
      orbitRing.rotation.x = Math.PI / 3;
      orbitRing.rotation.z = t * 0.8;
    },
  };
}
