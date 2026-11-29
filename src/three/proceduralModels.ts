import * as THREE from 'three';
import { LeverBlockSpec, LeverPartId, SimpleMachineCategory } from '../types/game';

// Ground height function shared by terrain mesh, prop placement, and player physics
export function groundHeightAt(x: number, z: number): number {
  // Bridge deck zone (walkable over river)
  if (Math.abs(x) <= 2.6 && z >= 1.2 && z <= 7.8) {
    const t = (z - 1.2) / 6.6;
    return 0.45 + Math.sin(t * Math.PI) * 0.45;
  }

  // River channel depression (around z = 4.5)
  const riverCenter = 4.5 + Math.sin(x * 0.12) * 0.8;
  const distRiver = Math.abs(z - riverCenter);
  if (distRiver < 3.0) {
    const depthFactor = Math.cos((distRiver / 3.0) * (Math.PI / 2));
    return -1.35 * depthFactor;
  }

  // Playable village plateau is gently flat with subtle organic undulation outside center
  const radial = Math.hypot(x, z);
  if (radial <= 24) {
    return 0;
  }
  const hillFactor = Math.min(1, (radial - 24) / 28);
  const hills =
    (Math.sin(x * 0.08) * Math.cos(z * 0.08) * 3.8 +
      Math.sin(x * 0.17 + 1.1) * 1.4 +
      3.2) *
    hillFactor;
  return Math.max(0, hills);
}

export function isWaterAt(x: number, z: number): boolean {
  if (Math.abs(x) <= 2.5 && z >= 1.2 && z <= 7.8) return false; // On bridge
  const riverCenter = 4.5 + Math.sin(x * 0.12) * 0.8;
  return Math.abs(z - riverCenter) < 2.35;
}

export function createCanvasLabelTexture(
  title: string,
  subtitle: string,
  bgHex: string,
  accentHex: string,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  // Background
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 512, 256);

  // Subtle wood/stone grain lines
  ctx.strokeStyle = 'rgba(255,255,255,0.08)';
  ctx.lineWidth = 3;
  for (let y = 16; y < 256; y += 24) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y + 6);
    ctx.stroke();
  }

  // Inner border
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 10;
  ctx.strokeRect(12, 12, 488, 232);

  // Top key badge
  ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
  ctx.fillRect(28, 26, 456, 48);
  ctx.fillStyle = '#fde68a';
  ctx.font = 'bold 26px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(subtitle, 256, 51);

  // Main Word Block Title
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 50px "Outfit", sans-serif';
  ctx.fillText(title, 256, 156);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

export function createHintPlaqueTexture(
  hintText: string,
  bgHex: string,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 512, 128);
  ctx.strokeStyle = bgHex;
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, 496, 112);

  ctx.fillStyle = '#fef3c7';
  ctx.font = 'bold 34px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(hintText, 256, 65);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

export interface ArticulatedCharacter {
  group: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  headGroup: THREE.Group;
}

export function buildCharacter(opts: {
  shirtColor: number;
  pantsColor: number;
  hatColor: number;
  skinColor?: number;
  hasHelmet?: boolean;
}): ArticulatedCharacter {
  const group = new THREE.Group();
  const skinMat = new THREE.MeshStandardMaterial({
    color: opts.skinColor ?? 0xf1c27d,
    roughness: 0.65,
    metalness: 0.02,
  });
  const shirtMat = new THREE.MeshStandardMaterial({
    color: opts.shirtColor,
    roughness: 0.72,
    metalness: 0.05,
  });
  const pantsMat = new THREE.MeshStandardMaterial({
    color: opts.pantsColor,
    roughness: 0.8,
    metalness: 0.05,
  });
  const bootMat = new THREE.MeshStandardMaterial({
    color: 0x3b2818,
    roughness: 0.85,
    metalness: 0.1,
  });
  const hatMat = new THREE.MeshStandardMaterial({
    color: opts.hatColor,
    roughness: 0.3,
    metalness: 0.25,
  });
  const beltMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.4,
    metalness: 0.5,
  });

  // Left & Right Legs (pivoted at hip y = 0.75)
  const makeLeg = (xOffset: number) => {
    const legPivot = new THREE.Group();
    legPivot.position.set(xOffset, 0.75, 0);
    const thigh = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.55, 0.26), pantsMat);
    thigh.position.y = -0.28;
    thigh.castShadow = true;
    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.22, 0.34), bootMat);
    boot.position.set(0, -0.64, 0.04);
    boot.castShadow = true;
    legPivot.add(thigh, boot);
    return legPivot;
  };

  const leftLeg = makeLeg(-0.17);
  const rightLeg = makeLeg(0.17);
  group.add(leftLeg, rightLeg);

  // Torso + Safety Vest + Tool Belt
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.72, 0.36), shirtMat);
  torso.position.y = 1.12;
  torso.castShadow = true;
  group.add(torso);

  const belt = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.11, 0.39), beltMat);
  belt.position.y = 0.82;
  group.add(belt);

  const buckle = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.09, 0.04),
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.8, roughness: 0.2 })
  );
  buckle.position.set(0, 0.82, 0.2);
  group.add(buckle);

  // Arms (pivoted at shoulder y = 1.42)
  const makeArm = (xOffset: number) => {
    const armPivot = new THREE.Group();
    armPivot.position.set(xOffset, 1.42, 0);
    const sleeve = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.45, 0.22), shirtMat);
    sleeve.position.y = -0.22;
    sleeve.castShadow = true;
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 10), skinMat);
    hand.position.y = -0.49;
    armPivot.add(sleeve, hand);
    return armPivot;
  };

  const leftArm = makeArm(-0.44);
  const rightArm = makeArm(0.44);
  group.add(leftArm, rightArm);

  // Head Group
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.68, 0);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.44, 0.44), skinMat);
  head.castShadow = true;
  headGroup.add(head);

  // Eyes
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.2 });
  const leftEye = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 0.04), eyeMat);
  leftEye.position.set(-0.1, 0.04, 0.22);
  const rightEye = leftEye.clone();
  rightEye.position.x = 0.1;
  headGroup.add(leftEye, rightEye);

  // Hard Hat / Cap
  if (opts.hasHelmet !== false) {
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(0.28, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55),
      hatMat
    );
    dome.position.y = 0.12;
    dome.castShadow = true;
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.34, 0.05, 16), hatMat);
    brim.position.set(0, 0.12, 0.04);
    headGroup.add(dome, brim);
  }

  group.add(headGroup);

  return { group, leftArm, rightArm, leftLeg, rightLeg, headGroup };
}

export function buildTerrainMesh(): THREE.Mesh {
  const geo = new THREE.PlaneGeometry(180, 180, 96, 96);
  geo.rotateX(-Math.PI / 2);

  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const colGrass = new THREE.Color(0x52a447);
  const colPath = new THREE.Color(0xc8a97e);
  const colSand = new THREE.Color(0xb89668);
  const colHill = new THREE.Color(0x3f8a3c);
  const tmpColor = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const y = groundHeightAt(x, z);
    pos.setY(i, y);

    // Paint dirt road from Plaza (0,-8) across Bridge (0,4.5) and fork to House (14,-11) & Workshop (-14,-11)
    const onMainRoad = Math.abs(x) < 2.3 && z > -16 && z < 16;
    const onBranchRoad =
      Math.abs(z + 10.5) < 1.8 && x > -17 && x < 17;

    if (y < -0.25) {
      tmpColor.copy(colSand);
    } else if (onMainRoad || onBranchRoad) {
      tmpColor.copy(colPath);
    } else if (y > 0.8) {
      tmpColor.copy(colHill);
    } else {
      tmpColor.copy(colGrass);
    }

    // Subtle organic variation
    const n = (Math.sin(x * 0.4) * Math.cos(z * 0.4)) * 0.04;
    colors[i * 3] = Math.min(1, Math.max(0, tmpColor.r + n));
    colors[i * 3 + 1] = Math.min(1, Math.max(0, tmpColor.g + n));
    colors[i * 3 + 2] = Math.min(1, Math.max(0, tmpColor.b + n));
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();

  const mat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.92,
    metalness: 0.0,
  });
  const terrain = new THREE.Mesh(geo, mat);
  terrain.receiveShadow = true;
  return terrain;
}

export function buildRiverMesh(): THREE.Mesh {
  const geo = new THREE.PlaneGeometry(170, 5.2, 64, 8);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    pos.setZ(i, z + 4.5 + Math.sin(x * 0.12) * 0.8);
  }
  geo.computeVertexNormals();

  const mat = new THREE.MeshStandardMaterial({
    color: 0x0ea5e9,
    roughness: 0.15,
    metalness: 0.25,
    transparent: true,
    opacity: 0.86,
  });

  // Animated subtle water ripples via onBeforeCompile
  mat.userData.timeUniform = { value: 0 };
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = mat.userData.timeUniform;
    shader.vertexShader = `uniform float uTime;\n` + shader.vertexShader;
    shader.vertexShader = shader.vertexShader.replace(
      '#include <begin_vertex>',
      `
      #include <begin_vertex>
      transformed.y += sin(transformed.x * 1.4 + uTime * 2.4) * 0.05 + cos(transformed.z * 2.0 + uTime * 1.8) * 0.04;
      `
    );
  };

  const river = new THREE.Mesh(geo, mat);
  river.position.y = -0.35;
  river.receiveShadow = true;
  return river;
}

export interface VillageConstructions {
  bridgeGroup: THREE.Group;
  bridgeFinishGroup: THREE.Group;
  houseGroup: THREE.Group;
  houseRoofGroup: THREE.Group;
  craneHookGroup: THREE.Group;
  seesawBeam: THREE.Group;
  wheelAxleGroup: THREE.Group;
  rampCrate: THREE.Mesh;
}

export function buildVillageLandmarks(): VillageConstructions {
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x9a6332, roughness: 0.82, metalness: 0.04 });
  const darkWoodMat = new THREE.MeshStandardMaterial({ color: 0x5c3a1e, roughness: 0.88, metalness: 0.05 });
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x78716c, roughness: 0.9, metalness: 0.05 });
  const brickMat = new THREE.MeshStandardMaterial({ color: 0xb95c3f, roughness: 0.85, metalness: 0.04 });
  const metalMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.35, metalness: 0.78 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.3, metalness: 0.7 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0xc2410c, roughness: 0.72, metalness: 0.05 });

  // 1. BRIDGE CONSTRUCTION SITE (at x = 0, z = 1.2..7.8)
  const bridgeGroup = new THREE.Group();
  const bridgeFinishGroup = new THREE.Group();

  // Stone piers in river
  [-1.9, 1.9].forEach((px) => {
    [2.4, 4.5, 6.6].forEach((pz) => {
      const pier = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.55, 2.2, 8), stoneMat);
      pier.position.set(px, -0.3, pz);
      pier.castShadow = true;
      pier.receiveShadow = true;
      bridgeGroup.add(pier);
    });
  });

  // Arched walkable planks
  for (let i = 0; i <= 14; i++) {
    const t = i / 14;
    const pz = 1.3 + t * 6.4;
    const py = 0.42 + Math.sin(t * Math.PI) * 0.45;
    const plank = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.16, 0.4), woodMat);
    plank.position.set(0, py, pz);
    plank.castShadow = true;
    plank.receiveShadow = true;
    bridgeGroup.add(plank);
  }

  // Handrail posts & beams (visible when Level 1 completes!)
  [-2.2, 2.2].forEach((rx) => {
    [1.6, 3.5, 5.5, 7.4].forEach((rz) => {
      const t = (rz - 1.2) / 6.6;
      const py = 0.45 + Math.sin(t * Math.PI) * 0.45;
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.15, 0.2), darkWoodMat);
      post.position.set(rx, py + 0.55, rz);
      post.castShadow = true;
      bridgeFinishGroup.add(post);
    });
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 6.2), goldMat);
    rail.position.set(rx, 1.65, 4.5);
    bridgeFinishGroup.add(rail);
  });
  bridgeGroup.add(bridgeFinishGroup);

  // Bridge Pulley Crane (at x = 4.2, z = 8.2)
  const craneBase = new THREE.Group();
  craneBase.position.set(4.5, 0, 8.2);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 5.4, 10), darkWoodMat);
  mast.position.y = 2.7;
  mast.castShadow = true;
  const boom = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.24, 0.24), darkWoodMat);
  boom.position.set(-1.3, 5.2, 0);
  boom.rotation.z = 0.15;
  const pulleyWheel = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.16, 16), metalMat);
  pulleyWheel.rotation.x = Math.PI / 2;
  pulleyWheel.position.set(-2.7, 4.9, 0);
  craneBase.add(mast, boom, pulleyWheel);

  const craneHookGroup = new THREE.Group();
  craneHookGroup.position.set(-2.7, 4.9, 0);
  const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.4, 8), goldMat);
  rope.position.y = -1.2;
  const timberBundle = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.45, 0.55), woodMat);
  timberBundle.position.y = -2.45;
  timberBundle.castShadow = true;
  craneHookGroup.add(rope, timberBundle);
  craneBase.add(craneHookGroup);
  bridgeGroup.add(craneBase);

  // 2. HOUSE CONSTRUCTION SITE (at x = 16, z = -12)
  const houseGroup = new THREE.Group();
  houseGroup.position.set(16, 0, -12);

  // Foundation slab
  const slab = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.45, 6.0), stoneMat);
  slab.position.y = 0.22;
  slab.receiveShadow = true;
  slab.castShadow = true;
  houseGroup.add(slab);

  // Brick walls (back, left, right partial)
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(6.6, 2.8, 0.35), brickMat);
  backWall.position.set(0, 1.8, -2.6);
  backWall.castShadow = true;
  backWall.receiveShadow = true;
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.35, 2.8, 5.2), brickMat);
  leftWall.position.set(-3.15, 1.8, 0);
  leftWall.castShadow = true;
  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.35, 2.2, 5.2), brickMat);
  rightWall.position.set(3.15, 1.5, 0);
  rightWall.castShadow = true;
  houseGroup.add(backWall, leftWall, rightWall);

  // Timber pillars
  [-3.2, 0, 3.2].forEach((cx) => {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.32, 3.2, 0.32), darkWoodMat);
    pillar.position.set(cx, 2.0, 2.55);
    pillar.castShadow = true;
    houseGroup.add(pillar);
  });

  // House Roof Group (completes when Level 2 unlocks!)
  const houseRoofGroup = new THREE.Group();
  const roofLeft = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.22, 3.8), roofMat);
  roofLeft.position.set(0, 4.15, -1.45);
  roofLeft.rotation.x = -0.45;
  roofLeft.castShadow = true;
  const roofRight = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.22, 3.8), roofMat);
  roofRight.position.set(0, 4.15, 1.45);
  roofRight.rotation.x = 0.45;
  roofRight.castShadow = true;
  houseRoofGroup.add(roofLeft, roofRight);
  houseGroup.add(houseRoofGroup);

  // Inclined ramp leading to house slab (Bidang Miring demo!)
  const houseRamp = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.14, 3.4), woodMat);
  houseRamp.position.set(-1.5, 0.28, 4.3);
  houseRamp.rotation.x = -0.15;
  houseRamp.receiveShadow = true;
  houseGroup.add(houseRamp);

  // 3. WORKSHOP, SEESAW LEVER, INCLINED RAMP & WELL (at x = -16, z = -12)
  const workshopGroup = new THREE.Group();
  workshopGroup.position.set(-16, 0, -12);

  // Workshop shelter
  const wsFloor = new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.24, 4.6), stoneMat);
  wsFloor.position.y = 0.12;
  wsFloor.receiveShadow = true;
  workshopGroup.add(wsFloor);

  [
    [-2.7, -2.0],
    [2.7, -2.0],
    [-2.7, 2.0],
    [2.7, 2.0],
  ].forEach(([px, pz]) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.17, 3.0, 8), darkWoodMat);
    post.position.set(px, 1.5, pz);
    post.castShadow = true;
    workshopGroup.add(post);
  });

  const wsRoof = new THREE.Mesh(new THREE.ConeGeometry(4.6, 1.5, 4), roofMat);
  wsRoof.position.y = 3.7;
  wsRoof.rotation.y = Math.PI / 4;
  wsRoof.castShadow = true;
  workshopGroup.add(wsRoof);

  // Animated Seesaw Lever outside workshop
  const seesawFulcrum = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.8, 3), goldMat);
  seesawFulcrum.position.set(0, 0.4, 4.5);
  seesawFulcrum.castShadow = true;
  workshopGroup.add(seesawFulcrum);

  const seesawBeam = new THREE.Group();
  seesawBeam.position.set(0, 0.85, 4.5);
  const plankMesh = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.14, 0.5), woodMat);
  plankMesh.castShadow = true;
  const loadBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.65, 0.65, 0.65),
    new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.6 })
  );
  loadBox.position.set(1.4, 0.4, 0);
  loadBox.castShadow = true;
  seesawBeam.add(plankMesh, loadBox);
  workshopGroup.add(seesawBeam);

  // Inclined Ramp + Animated Crate (Bidang Miring)
  const rampBase = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.2, 1.6), stoneMat);
  rampBase.position.set(5.2, 0.6, 2.8);
  const rampPlank = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.14, 1.3), woodMat);
  rampPlank.position.set(3.2, 0.62, 2.8);
  rampPlank.rotation.z = 0.36;
  rampPlank.castShadow = true;
  const rampCrate = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, 0.55, 0.55),
    new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.55 })
  );
  rampCrate.position.set(3.2, 0.95, 2.8);
  rampCrate.castShadow = true;
  workshopGroup.add(rampBase, rampPlank, rampCrate);

  // Village Well with Wheel & Axle Crank (Roda Berporos)
  const wellBase = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.1, 0.9, 14), stoneMat);
  wellBase.position.set(-4.5, 0.45, 3.8);
  wellBase.castShadow = true;
  const wellWater = new THREE.Mesh(
    new THREE.CylinderGeometry(0.75, 0.75, 0.1, 14),
    new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.15 })
  );
  wellWater.position.set(-4.5, 0.75, 3.8);
  const wellPostL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.9, 0.16), darkWoodMat);
  wellPostL.position.set(-5.3, 1.35, 3.8);
  const wellPostR = wellPostL.clone();
  wellPostR.position.x = -3.7;
  workshopGroup.add(wellBase, wellWater, wellPostL, wellPostR);

  const wheelAxleGroup = new THREE.Group();
  wheelAxleGroup.position.set(-4.5, 1.95, 3.8);
  const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 1.7, 12), woodMat);
  axle.rotation.z = Math.PI / 2;
  const crankWheel = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.07, 8, 18), metalMat);
  crankWheel.rotation.y = Math.PI / 2;
  crankWheel.position.x = 0.95;
  const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.9, 0.08), metalMat);
  spoke.position.x = 0.95;
  wheelAxleGroup.add(axle, crankWheel, spoke);
  workshopGroup.add(wheelAxleGroup);

  // Assemble all into bridgeGroup/houseGroup/workshopGroup
  const masterGroup = new THREE.Group();
  masterGroup.add(bridgeGroup, houseGroup, workshopGroup);

  // Put workshop inside bridgeGroup return reference so caller adds masterGroup?
  // Better: attach workshopGroup to houseGroup? No, return clean parent! Let's add workshopGroup to bridgeGroup? Wait: let's add workshopGroup to scene separately or put it on houseGroup. Actually let's attach workshopGroup to bridgeGroup? No, let's make bridgeGroup contain only bridge and add workshopGroup inside houseGroup? Let's keep clean: attach workshopGroup to bridgeGroup? Wait, let's return `workshopGroup` too! Let's just add workshopGroup to `houseGroup` at world offset? No, simpler: let's add a `worldGroup` or add `workshopGroup` directly in `WorldCanvas3D`. Even simpler: let's add `workshopGroup` as a child of `bridgeGroup` at `(0,0,0)`? No, let's keep `worldRoot` in `VillageConstructions`! Wait: let's check what we returned: `bridgeGroup`, `houseGroup`, etc. Let's add `workshopGroup` to `VillageConstructions` interface!
  // Let's keep `workshopGroup` attached to `bridgeGroup`? No, let's add `workshopGroup` cleanly by adding it to `bridgeGroup` or exposing it. Let's expose `rootGroup`!
  bridgeGroup.add(workshopGroup); // Attached at origin (0,0,0), clean and always rendered!

  return {
    bridgeGroup,
    bridgeFinishGroup,
    houseGroup,
    houseRoofGroup,
    craneHookGroup,
    seesawBeam,
    wheelAxleGroup,
    rampCrate,
  };
}

export function buildInstancedForestAndRocks(scene: THREE.Scene) {
  // Instanced Trees (Trunks + Foliage Cones)
  const treeCoords: Array<[number, number]> = [];
  for (let i = 0; i < 65; i++) {
    const angle = (i / 65) * Math.PI * 2 + (i % 3) * 0.12;
    const dist = 26 + ((i * 17) % 24);
    const tx = Math.cos(angle) * dist;
    const tz = Math.sin(angle) * dist;
    if (Math.abs(tz - 4.5) < 4.5) continue; // keep out of river
    if (Math.abs(tx) < 4 && Math.abs(tz) < 12) continue;
    treeCoords.push([tx, tz]);
  }

  const trunkGeo = new THREE.CylinderGeometry(0.28, 0.42, 2.4, 8);
  trunkGeo.translate(0, 1.2, 0);
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x6b4423, roughness: 0.92 });
  const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, treeCoords.length);
  trunks.castShadow = true;
  trunks.receiveShadow = true;

  const crownGeo = new THREE.ConeGeometry(1.85, 3.8, 9);
  crownGeo.translate(0, 3.8, 0);
  const crownMat = new THREE.MeshStandardMaterial({ color: 0x2f855a, roughness: 0.85 });
  const crowns = new THREE.InstancedMesh(crownGeo, crownMat, treeCoords.length);
  crowns.castShadow = true;

  const dummy = new THREE.Object3D();
  const tint = new THREE.Color();

  treeCoords.forEach(([tx, tz], i) => {
    const ty = groundHeightAt(tx, tz);
    const scale = 0.85 + ((i * 37) % 30) / 100;
    dummy.position.set(tx, ty, tz);
    dummy.rotation.y = (i * 1.3) % (Math.PI * 2);
    dummy.scale.set(scale, scale, scale);
    dummy.updateMatrix();
    trunks.setMatrixAt(i, dummy.matrix);
    crowns.setMatrixAt(i, dummy.matrix);

    tint.setHSL(0.35 + ((i % 5) - 2) * 0.015, 0.55, 0.34 + (i % 4) * 0.04);
    crowns.setColorAt(i, tint);
  });

  trunks.computeBoundingSphere();
  crowns.computeBoundingSphere();
  scene.add(trunks, crowns);

  // Instanced Boulders
  const rockGeo = new THREE.DodecahedronGeometry(0.75, 0);
  const rockMat = new THREE.MeshStandardMaterial({ color: 0x78716c, roughness: 0.92 });
  const rockCoords: Array<[number, number]> = [
    [-11, 6.8],
    [10, 7.2],
    [-20, 2.2],
    [22, 1.8],
    [-23, -15],
    [24, -17],
    [9, 17],
    [-10, 18],
    [-25, 12],
    [25, 13],
    [0, -23],
    [13, -21],
    [-13, -21],
    [21, -4],
    [-22, -2],
    [6, 1.6],
    [-6, 1.7],
    [18, 8.5],
    [-18, 8.5],
    [27, -9],
    [-27, -9],
  ];
  const rocks = new THREE.InstancedMesh(rockGeo, rockMat, rockCoords.length);
  rocks.castShadow = true;
  rocks.receiveShadow = true;
  rockCoords.forEach(([rx, rz], i) => {
    const ry = groundHeightAt(rx, rz);
    const s = 0.75 + (i % 5) * 0.22;
    dummy.position.set(rx, ry + s * 0.35, rz);
    dummy.rotation.set(i * 0.4, i * 1.1, 0);
    dummy.scale.set(s * 1.2, s * 0.75, s);
    dummy.updateMatrix();
    rocks.setMatrixAt(i, dummy.matrix);
  });
  rocks.computeBoundingSphere();
  scene.add(rocks);
}

export function buildCollectibleMesh(category: SimpleMachineCategory): THREE.Group {
  const group = new THREE.Group();
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    metalness: 0.65,
    roughness: 0.25,
    emissive: 0x78350f,
    emissiveIntensity: 0.35,
  });
  const silverMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    metalness: 0.8,
    roughness: 0.2,
  });
  const accentColor =
    category === 'tuas'
      ? 0xd97706
      : category === 'katrol'
      ? 0x0284c7
      : category === 'bidang_miring'
      ? 0x059669
      : 0x7c3aed;
  const accentMat = new THREE.MeshStandardMaterial({
    color: accentColor,
    roughness: 0.35,
    metalness: 0.3,
    emissive: accentColor,
    emissiveIntensity: 0.25,
  });

  // Glowing pedestal ring
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.05, 8, 24), accentMat);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.08;
  group.add(ring);

  if (category === 'tuas') {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.12, 0.16), silverMat);
    bar.position.y = 0.7;
    bar.rotation.z = 0.35;
    const fulcrum = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.3, 3), goldMat);
    fulcrum.position.y = 0.48;
    group.add(bar, fulcrum);
  } else if (category === 'katrol') {
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.08, 10, 20), silverMat);
    wheel.position.y = 0.72;
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.2, 12), goldMat);
    hub.rotation.x = Math.PI / 2;
    hub.position.y = 0.72;
    group.add(wheel, hub);
  } else if (category === 'bidang_miring') {
    const wedge = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.75, 3), accentMat);
    wedge.rotation.y = Math.PI / 6;
    wedge.position.y = 0.68;
    const crate = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.24), goldMat);
    crate.position.set(0.1, 0.85, 0);
    group.add(wedge, crate);
  } else {
    const tire = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.09, 10, 20), accentMat);
    tire.position.y = 0.72;
    const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.55, 10), goldMat);
    axle.rotation.x = Math.PI / 2;
    axle.position.y = 0.72;
    group.add(tire, axle);
  }

  return group;
}

export function buildQuizTool3DModel(toolId: string): THREE.Group {
  const group = new THREE.Group();
  const metalMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.78, roughness: 0.24 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.72 });
  const tumpuMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.5, roughness: 0.3 });
  const kuasaMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.4 });
  const bebanMat = new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.45 });

  switch (toolId) {
    case 'gunting': {
      const b1 = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.08, 0.22), metalMat);
      b1.rotation.y = 0.18;
      const b2 = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.08, 0.22), metalMat);
      b2.rotation.y = -0.18;
      b2.position.y = 0.09;
      const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.24, 14), tumpuMat);
      screw.position.y = 0.05;
      const h1 = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.06, 8, 16), kuasaMat);
      h1.rotation.x = Math.PI / 2;
      h1.position.set(-1.15, 0.04, 0.25);
      const h2 = h1.clone();
      h2.position.set(-1.15, 0.04, -0.25);
      group.add(b1, b2, screw, h1, h2);
      group.position.y = 0.3;
      break;
    }
    case 'linggis': {
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 2.7, 10), metalMat);
      bar.rotation.z = Math.PI / 2 - 0.18;
      bar.position.y = 0.35;
      const stone = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.45, 4), tumpuMat);
      stone.position.set(0, 0.2, 0);
      const rockLoad = new THREE.Mesh(new THREE.DodecahedronGeometry(0.36, 0), bebanMat);
      rockLoad.position.set(-1.15, 0.32, 0);
      group.add(bar, stone, rockLoad);
      break;
    }
    case 'gerobak_sorong': {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.14, 16), tumpuMat);
      wheel.rotation.x = Math.PI / 2;
      wheel.position.set(-1.05, 0.32, 0);
      const tray = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.46, 0.8), bebanMat);
      tray.position.set(-0.05, 0.58, 0);
      const handleL = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.4, 8), kuasaMat);
      handleL.rotation.z = Math.PI / 2 - 0.1;
      handleL.position.set(0.15, 0.48, 0.34);
      const handleR = handleL.clone();
      handleR.position.z = -0.34;
      group.add(wheel, tray, handleL, handleR);
      break;
    }
    case 'pinset': {
      const arm1 = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.06, 0.18), metalMat);
      arm1.position.set(0, 0.34, 0);
      arm1.rotation.z = -0.09;
      const arm2 = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.06, 0.18), metalMat);
      arm2.position.set(0, 0.14, 0);
      arm2.rotation.z = 0.09;
      const weld = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.22, 12), tumpuMat);
      weld.rotation.x = Math.PI / 2;
      weld.position.set(-1.08, 0.24, 0);
      const nut = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.12, 6), bebanMat);
      nut.position.set(1.08, 0.24, 0);
      group.add(arm1, arm2, weld, nut);
      break;
    }
    default: {
      // Generalized detailed Lever Workbench Model (Plank + Fulcrum + Load + Effort Handle)
      const fulcrum = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.55, 3), tumpuMat);
      fulcrum.position.set(0, 0.28, 0);
      const plank = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.12, 0.42), woodMat);
      plank.position.set(0, 0.58, 0);
      const load = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.42), bebanMat);
      load.position.set(0.92, 0.85, 0);
      const effort = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.36, 12), kuasaMat);
      effort.position.set(-0.92, 0.82, 0);
      group.add(fulcrum, plank, load, effort);
      break;
    }
  }
  return group;
}

export interface QuizArena3D {
  group: THREE.Group;
  blockMeshes: Map<LeverPartId, THREE.Group>;
  hintMeshes: Map<LeverPartId, THREE.Mesh>;
  slotPositions: THREE.Vector3[];
  trayPositions: Record<LeverPartId, THREE.Vector3>;
  toolMount: THREE.Group;
  rackSlots: THREE.Mesh[];
}

export function buildQuizArena3D(
  blocks: LeverBlockSpec[],
  maxAnisotropy: number
): QuizArena3D {
  const group = new THREE.Group();
  // Position quiz pavilion at central plaza (x=0, z=-4.2) facing north toward bridge!
  group.position.set(0, 0, -4.2);

  const tableMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.78 });
  const stageMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55, metalness: 0.2 });
  const slotMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.45,
    metalness: 0.25,
  });

  // Wooden Workbench Platform
  const tableTop = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.28, 3.8), tableMat);
  tableTop.position.set(0, 1.05, 0);
  tableTop.castShadow = true;
  tableTop.receiveShadow = true;
  group.add(tableTop);

  [
    [-3.2, -1.5],
    [3.2, -1.5],
    [-3.2, 1.5],
    [3.2, 1.5],
  ].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.05, 0.28), tableMat);
    leg.position.set(lx, 0.52, lz);
    leg.castShadow = true;
    group.add(leg);
  });

  // Display Pedestal behind Rack for 3D Tool Model
  const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.7, 0.25, 24), stageMat);
  pedestal.position.set(0, 1.31, -0.85);
  group.add(pedestal);

  const toolMount = new THREE.Group();
  toolMount.position.set(0, 1.48, -0.85);
  group.add(toolMount);

  // 3-Slot Answer Rack directly in front of the 3D Tool Display!
  const rackBase = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.16, 1.15), stageMat);
  rackBase.position.set(0, 1.24, 0.25);
  group.add(rackBase);

  const slotPositions = [
    new THREE.Vector3(-1.75, 1.58, 0.25),
    new THREE.Vector3(0, 1.58, 0.25),
    new THREE.Vector3(1.75, 1.58, 0.25),
  ];

  const rackSlots: THREE.Mesh[] = [];
  slotPositions.forEach((pos, idx) => {
    const pad = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.1, 0.85), slotMat.clone());
    pad.position.set(pos.x, 1.35, pos.z);
    pad.userData = { quizSlotIndex: idx };
    group.add(pad);
    rackSlots.push(pad);
  });

  // 3 Clickable 3D Word Blocks in front tray
  const trayPositions: Record<LeverPartId, THREE.Vector3> = {
    tumpu: new THREE.Vector3(-1.85, 1.58, 1.32),
    kuasa: new THREE.Vector3(0, 1.58, 1.32),
    beban: new THREE.Vector3(1.85, 1.58, 1.32),
  };

  const blockMeshes = new Map<LeverPartId, THREE.Group>();
  const hintMeshes = new Map<LeverPartId, THREE.Mesh>();

  blocks.forEach((b) => {
    const bGroup = new THREE.Group();
    bGroup.position.copy(trayPositions[b.id]);

    const frontTex = createCanvasLabelTexture(
      b.label,
      `TEKAN [${b.keyNumber}]`,
      b.colorHex,
      '#fef3c7',
      maxAnisotropy
    );
    const bodyMat = new THREE.MeshStandardMaterial({
      color: b.colorHex,
      roughness: 0.4,
      metalness: 0.15,
    });
    const faceMat = new THREE.MeshStandardMaterial({
      map: frontTex,
      roughness: 0.35,
      metalness: 0.08,
    });

    const block = new THREE.Mesh(
      new THREE.BoxGeometry(1.48, 0.56, 0.72),
      [bodyMat, bodyMat, faceMat, bodyMat, faceMat, bodyMat]
    );
    block.castShadow = true;
    block.userData = { quizBlockId: b.id };
    bGroup.add(block);

    // Touch-friendly transparent hit box so Android taps always register cleanly
    const hitProxy = new THREE.Mesh(
      new THREE.BoxGeometry(1.72, 0.88, 1.05),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
    );
    hitProxy.userData = { quizBlockId: b.id };
    bGroup.add(hitProxy);

    // 3D Hint Plaque (hidden until Petunjuk button clicked!)
    const hintTex = createHintPlaqueTexture(b.hintJenis, b.colorHex, maxAnisotropy);
    const hintPlaque = new THREE.Mesh(
      new THREE.PlaneGeometry(1.55, 0.38),
      new THREE.MeshBasicMaterial({ map: hintTex })
    );
    hintPlaque.position.set(0, 0.56, 0.05);
    hintPlaque.userData = { quizBlockId: b.id };
    hintPlaque.visible = false;
    bGroup.add(hintPlaque);

    hintMeshes.set(b.id, hintPlaque);
    blockMeshes.set(b.id, bGroup);
    group.add(bGroup);
  });

  return {
    group,
    blockMeshes,
    hintMeshes,
    slotPositions,
    trayPositions,
    toolMount,
    rackSlots,
  };
}
