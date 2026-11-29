import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { COLLECTIBLES, LEVER_BLOCKS, NPCS } from '../data/learningContent';
import {
  buildCharacter,
  buildCollectibleMesh,
  buildInstancedForestAndRocks,
  buildQuizArena3D,
  buildQuizTool3DModel,
  buildRiverMesh,
  buildTerrainMesh,
  buildVillageLandmarks,
  groundHeightAt,
  isWaterAt,
} from '../three/proceduralModels';
import { CollectibleSpec, GameMode, LeverPartId, NPCSpec } from '../types/game';

interface WorldCanvas3DProps {
  mode: GameMode;
  collectedIds: string[];
  completedLevels: number[];
  quizToolId: string;
  quizSlots: Array<LeverPartId | null>;
  showQuizHints: boolean;
  quizResultState: 'idle' | 'correct' | 'wrong';
  mobileInputRef: React.MutableRefObject<{ moveX: number; moveY: number; jump: boolean }>;
  onCollect: (item: CollectibleSpec) => void;
  onNearbyNpcChange: (npc: NPCSpec | null) => void;
  onInteractNpc: (npc: NPCSpec) => void;
  onWaterHazard: () => void;
  onQuizBlockClick: (partId: LeverPartId) => void;
  onJumpAudio: () => void;
}

// Pre-allocated scratch vectors to keep render loop 100% GC-free
const _camTargetPos = new THREE.Vector3();
const _camLookAt = new THREE.Vector3();
const _curLookAt = new THREE.Vector3(0, 1.2, 0);
const _moveDir = new THREE.Vector3();
const _mouseNdc = new THREE.Vector2();

const OBSTACLES: Array<{ x: number; z: number; rx: number; rz: number }> = [
  // House walls
  { x: 16, z: -14.6, rx: 3.5, rz: 0.5 },
  { x: 12.85, z: -12, rx: 0.45, rz: 2.7 },
  { x: 19.15, z: -12, rx: 0.45, rz: 2.7 },
  // Bridge Crane base
  { x: 4.5, z: 8.2, rx: 0.7, rz: 0.7 },
  // Well base
  { x: -20.5, z: -8.2, rx: 1.2, rz: 1.2 },
  // Quiz workbench
  { x: 0, z: -4.2, rx: 3.7, rz: 2.0 },
];

export const WorldCanvas3D: React.FC<WorldCanvas3DProps> = ({
  mode,
  collectedIds,
  completedLevels,
  quizToolId,
  quizSlots,
  showQuizHints,
  quizResultState,
  mobileInputRef,
  onCollect,
  onNearbyNpcChange,
  onInteractNpc,
  onWaterHazard,
  onQuizBlockClick,
  onJumpAudio,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [contextLost, setContextLost] = useState(false);
  const [touchStickUi, setTouchStickUi] = useState<{
    active: boolean;
    originX: number;
    originY: number;
    dx: number;
    dy: number;
  } | null>(null);

  // Sync latest React props into mutable refs so WebGL never tears down
  const propsRef = useRef({
    mode,
    collectedIds,
    completedLevels,
    quizToolId,
    quizSlots,
    showQuizHints,
    quizResultState,
    onCollect,
    onNearbyNpcChange,
    onInteractNpc,
    onWaterHazard,
    onQuizBlockClick,
    onJumpAudio,
  });
  propsRef.current = {
    mode,
    collectedIds,
    completedLevels,
    quizToolId,
    quizSlots,
    showQuizHints,
    quizResultState,
    onCollect,
    onNearbyNpcChange,
    onInteractNpc,
    onWaterHazard,
    onQuizBlockClick,
    onJumpAudio,
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // 1. Software WebGL probe
    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas').getContext('webgl2');
        if (!probe) return true;
        const ext = probe.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
        const gpu = String(probe.getParameter(param));
        probe.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    // 2. Renderer & Scene
    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.touchAction = 'none';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const skyColor = new THREE.Color(0x9bd7f5);
    scene.background = skyColor;
    scene.fog = new THREE.FogExp2(0x9bd7f5, 0.011);

    const camera = new THREE.PerspectiveCamera(
      52,
      (container.clientWidth || window.innerWidth) / (container.clientHeight || window.innerHeight),
      0.1,
      200
    );
    camera.position.set(0, 6.5, -14);

    // 3. Studio Environment Reflection
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    pmremGenerator.dispose();

    // 4. Three-point Daylight Rig
    const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x6b8e23, 0.72);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfff4d6, 1.85);
    sunLight.position.set(22, 32, 16);
    sunLight.castShadow = !isSoftwareGl;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    sunLight.shadow.camera.near = 2;
    sunLight.shadow.camera.far = 95;
    sunLight.shadow.camera.left = -30;
    sunLight.shadow.camera.right = 30;
    sunLight.shadow.camera.top = 30;
    sunLight.shadow.camera.bottom = -30;
    sunLight.shadow.bias = -0.0005;
    sunLight.shadow.normalBias = 0.02;
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight(0x93c5fd, 0.48);
    rimLight.position.set(-18, 12, -20);
    scene.add(rimLight);

    // 5. World Geometry
    const terrain = buildTerrainMesh();
    scene.add(terrain);

    const river = buildRiverMesh();
    scene.add(river);

    const landmarks = buildVillageLandmarks();
    scene.add(landmarks.bridgeGroup, landmarks.houseGroup);

    buildInstancedForestAndRocks(scene);

    // Decorative clouds in sky
    const cloudMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95 });
    const clouds: THREE.Group[] = [];
    for (let i = 0; i < 8; i++) {
      const cg = new THREE.Group();
      const puff1 = new THREE.Mesh(new THREE.SphereGeometry(2.2, 10, 8), cloudMat);
      const puff2 = new THREE.Mesh(new THREE.SphereGeometry(1.6, 10, 8), cloudMat);
      puff2.position.set(1.8, -0.3, 0.3);
      const puff3 = new THREE.Mesh(new THREE.SphereGeometry(1.5, 10, 8), cloudMat);
      puff3.position.set(-1.7, -0.4, -0.2);
      cg.add(puff1, puff2, puff3);
      cg.position.set(-45 + i * 14, 18 + (i % 3) * 2.5, -25 + ((i * 19) % 45));
      cg.scale.set(1.3, 0.75, 1.0);
      scene.add(cg);
      clouds.push(cg);
    }

    // 6. Player Character (starts near Plaza facing Bridge)
    const player = buildCharacter({
      shirtColor: 0x0284c7,
      pantsColor: 0x1e293b,
      hatColor: 0xf59e0b,
      hasHelmet: true,
    });
    player.group.position.set(0, 0, -0.5);
    scene.add(player.group);

    // 7. NPCs + Floating Quest Beacons
    const npcInstances = NPCS.map((npc) => {
      const colorHex = parseInt(npc.accentColor.replace('#', ''), 16);
      const char = buildCharacter({
        shirtColor: colorHex,
        pantsColor: 0x334155,
        hatColor: 0xffffff,
        hasHelmet: npc.id !== 'npc_nita',
      });
      const y = groundHeightAt(npc.position[0], npc.position[1]);
      char.group.position.set(npc.position[0], y, npc.position[1]);
      char.group.rotation.y = npc.rotationY;

      const marker = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.24, 0),
        new THREE.MeshStandardMaterial({
          color: colorHex,
          emissive: colorHex,
          emissiveIntensity: 0.45,
          roughness: 0.25,
        })
      );
      marker.position.y = 2.55;
      char.group.add(marker);
      scene.add(char.group);
      return { spec: npc, char, marker };
    });

    // 8. Collectibles
    const collectibleNodes = COLLECTIBLES.map((col) => {
      const mesh = buildCollectibleMesh(col.category);
      const y = groundHeightAt(col.position[0], col.position[1]);
      mesh.position.set(col.position[0], y, col.position[1]);
      scene.add(mesh);
      return { spec: col, mesh };
    });

    // 9. 3D Quiz Arena (Word Blocks + Answer Rack + Tool Pedestal)
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const quizArena = buildQuizArena3D(LEVER_BLOCKS, maxAniso);
    scene.add(quizArena.group);

    let activeQuizToolId = '';
    let activeToolMesh: THREE.Group | null = null;

    const syncQuizToolMesh = (toolId: string) => {
      if (toolId === activeQuizToolId) return;
      activeQuizToolId = toolId;
      if (activeToolMesh) {
        quizArena.toolMount.remove(activeToolMesh);
      }
      activeToolMesh = buildQuizTool3DModel(toolId);
      quizArena.toolMount.add(activeToolMesh);
    };
    syncQuizToolMesh(propsRef.current.quizToolId);

    // Pre-compile shaders on GPU devices
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // 10. Input State (Keyboard + Touch Joystick + Tap-to-Walk + Pointer Orbit + Raycaster for Quiz Blocks)
    const keys: Record<string, boolean> = {};
    let cameraYaw = 0; // 0 = behind player looking +Z toward bridge
    let cameraPitch = 0.34;
    let isDragging = false;
    let dragMoved = false;
    let downX = 0;
    let downY = 0;
    let prevPointerX = 0;
    let prevPointerY = 0;
    let hoveredBlockId: LeverPartId | null = null;
    let lastRaycastTime = 0;

    // Touch-screen virtual joystick & tap-to-walk state
    let movePointerId: number | null = null;
    let moveOriginX = 0;
    let moveOriginY = 0;
    let touchMoveX = 0;
    let touchMoveY = 0;
    let orbitPointerId: number | null = null;
    let walkTarget: THREE.Vector3 | null = null;
    const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    const tapIntersect = new THREE.Vector3();

    const raycaster = new THREE.Raycaster();
    const clickableQuizMeshes: THREE.Object3D[] = [];
    quizArena.blockMeshes.forEach((bGroup) => {
      clickableQuizMeshes.push(bGroup);
    });

    const playerPhysics = {
      vx: 0,
      vy: 0,
      vz: 0,
      grounded: true,
      walkPhase: 0,
      nearbyNpcId: null as string | null,
      waterCooldown: 0,
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      keys[e.code] = true;
      walkTarget = null;

      if (propsRef.current.mode === 'explore') {
        if (e.code === 'Space' && playerPhysics.grounded) {
          playerPhysics.vy = 6.2;
          playerPhysics.grounded = false;
          propsRef.current.onJumpAudio();
        }
        if (e.code === 'KeyE' && playerPhysics.nearbyNpcId) {
          const found = NPCS.find((n) => n.id === playerPhysics.nearbyNpcId);
          if (found) propsRef.current.onInteractNpc(found);
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keys[e.code] = false;
    };

    const onPointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
      dragMoved = false;

      if (propsRef.current.mode === 'explore' && e.pointerType === 'touch') {
        const w = container.clientWidth || window.innerWidth;
        if (e.clientX < w * 0.52 && movePointerId === null) {
          movePointerId = e.pointerId;
          moveOriginX = e.clientX;
          moveOriginY = e.clientY;
          touchMoveX = 0;
          touchMoveY = 0;
          setTouchStickUi({ active: true, originX: e.clientX, originY: e.clientY, dx: 0, dy: 0 });
          return;
        }
        if (orbitPointerId === null) {
          orbitPointerId = e.pointerId;
          isDragging = true;
          prevPointerX = e.clientX;
          prevPointerY = e.clientY;
        }
        return;
      }

      isDragging = true;
      prevPointerX = e.clientX;
      prevPointerY = e.clientY;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerId === movePointerId && propsRef.current.mode === 'explore') {
        const dx = e.clientX - moveOriginX;
        const dy = e.clientY - moveOriginY;
        const maxR = 48;
        const dist = Math.hypot(dx, dy);
        if (dist > 6) {
          dragMoved = true;
          walkTarget = null;
        }
        const clamped = Math.min(dist, maxR);
        const angle = Math.atan2(dy, dx);
        const cx = Math.cos(angle) * clamped;
        const cy = Math.sin(angle) * clamped;
        touchMoveX = cx / maxR;
        touchMoveY = -cy / maxR;
        setTouchStickUi({ active: true, originX: moveOriginX, originY: moveOriginY, dx: cx, dy: cy });
        return;
      }

      if (
        (isDragging && (orbitPointerId === null || e.pointerId === orbitPointerId)) &&
        propsRef.current.mode === 'explore'
      ) {
        const dx = e.clientX - prevPointerX;
        const dy = e.clientY - prevPointerY;
        if (Math.hypot(e.clientX - downX, e.clientY - downY) > 10) dragMoved = true;
        cameraYaw -= dx * 0.006;
        cameraPitch = THREE.MathUtils.clamp(cameraPitch + dy * 0.004, 0.14, 0.85);
        prevPointerX = e.clientX;
        prevPointerY = e.clientY;
        return;
      }

      if (propsRef.current.mode === 'quiz') {
        const now = performance.now();
        if (now - lastRaycastTime < 45) return;
        lastRaycastTime = now;
        const rect = renderer.domElement.getBoundingClientRect();
        _mouseNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        _mouseNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(_mouseNdc, camera);
        const hits = raycaster.intersectObjects(clickableQuizMeshes, true);
        if (hits.length > 0 && hits[0].object.userData.quizBlockId) {
          hoveredBlockId = hits[0].object.userData.quizBlockId as LeverPartId;
          renderer.domElement.style.cursor = 'pointer';
        } else {
          hoveredBlockId = null;
          renderer.domElement.style.cursor = 'default';
        }
      } else {
        renderer.domElement.style.cursor = isDragging ? 'grabbing' : 'grab';
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (e.pointerId === movePointerId) {
        const distFromDown = Math.hypot(e.clientX - moveOriginX, e.clientY - moveOriginY);
        movePointerId = null;
        touchMoveX = 0;
        touchMoveY = 0;
        setTouchStickUi(null);

        // Quick tap on left screen in explore mode: walk to tapped world ground point
        if (distFromDown < 14 && propsRef.current.mode === 'explore') {
          const rect = renderer.domElement.getBoundingClientRect();
          _mouseNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
          _mouseNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
          raycaster.setFromCamera(_mouseNdc, camera);
          if (raycaster.ray.intersectPlane(groundPlane, tapIntersect)) {
            tapIntersect.x = THREE.MathUtils.clamp(tapIntersect.x, -24, 24);
            tapIntersect.z = THREE.MathUtils.clamp(tapIntersect.z, -24, 24);
            walkTarget = tapIntersect.clone();
          }
        }
        return;
      }

      if (e.pointerId === orbitPointerId) {
        orbitPointerId = null;
      }

      const tapDist = Math.hypot(e.clientX - downX, e.clientY - downY);

      if (propsRef.current.mode === 'quiz' && tapDist < 24) {
        const rect = renderer.domElement.getBoundingClientRect();
        _mouseNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        _mouseNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(_mouseNdc, camera);
        const hits = raycaster.intersectObjects(clickableQuizMeshes, true);
        if (hits.length > 0 && hits[0].object.userData.quizBlockId) {
          propsRef.current.onQuizBlockClick(hits[0].object.userData.quizBlockId as LeverPartId);
        }
      } else if (
        propsRef.current.mode === 'explore' &&
        tapDist < 14 &&
        !dragMoved &&
        e.target === renderer.domElement
      ) {
        // Tap anywhere on 3D ground to walk smoothly there
        const rect = renderer.domElement.getBoundingClientRect();
        _mouseNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        _mouseNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(_mouseNdc, camera);
        if (raycaster.ray.intersectPlane(groundPlane, tapIntersect)) {
          tapIntersect.x = THREE.MathUtils.clamp(tapIntersect.x, -24, 24);
          tapIntersect.z = THREE.MathUtils.clamp(tapIntersect.z, -24, 24);
          walkTarget = tapIntersect.clone();
        }
      }

      isDragging = false;
      if (propsRef.current.mode !== 'quiz') {
        renderer.domElement.style.cursor = 'grab';
      }
    };

    const onPointerCancel = (e: PointerEvent) => {
      if (e.pointerId === movePointerId) {
        movePointerId = null;
        touchMoveX = 0;
        touchMoveY = 0;
        setTouchStickUi(null);
      }
      if (e.pointerId === orbitPointerId) {
        orbitPointerId = null;
      }
      isDragging = false;
    };

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onContextRestored = () => {
      setContextLost(false);
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('resize', onResize);
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerCancel);
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    // 11. Main Game Loop with Software-WebGL afterDraw pacing
    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;

      const dt = Math.min(clock.getDelta(), 0.08);
      const elapsed = clock.elapsedTime;
      const current = propsRef.current;

      // Animate river ripples & ambient props
      (river.material as THREE.MeshStandardMaterial).userData.timeUniform.value = elapsed;
      landmarks.craneHookGroup.position.y = 4.9 + Math.sin(elapsed * 1.1) * 0.25;
      landmarks.seesawBeam.rotation.z = Math.sin(elapsed * 1.4) * 0.14;
      landmarks.wheelAxleGroup.rotation.x = elapsed * 0.9;
      landmarks.rampCrate.position.x = 3.2 + Math.sin(elapsed * 0.9) * 0.85;
      landmarks.rampCrate.position.y = 0.95 + Math.sin(elapsed * 0.9) * 0.32;

      clouds.forEach((cg, idx) => {
        cg.position.x += dt * (0.25 + (idx % 3) * 0.08);
        if (cg.position.x > 55) cg.position.x = -55;
      });

      // Construction progression visibility
      landmarks.bridgeFinishGroup.visible = current.completedLevels.includes(1);
      landmarks.houseRoofGroup.visible = current.completedLevels.includes(2);

      // Update collectibles spin & proximity pickup
      collectibleNodes.forEach(({ spec, mesh }, idx) => {
        const collected = current.collectedIds.includes(spec.id);
        mesh.visible = !collected;
        if (!collected) {
          mesh.rotation.y = elapsed * 1.8 + idx;
          const baseY = groundHeightAt(spec.position[0], spec.position[1]);
          mesh.position.y = baseY + Math.sin(elapsed * 2.4 + idx) * 0.14;

          if (current.mode === 'explore') {
            const dist = Math.hypot(
              player.group.position.x - spec.position[0],
              player.group.position.z - spec.position[1]
            );
            if (dist < 1.55) {
              current.onCollect(spec);
            }
          }
        }
      });

      // Update NPC idle animations & proximity check
      let closestNpc: NPCSpec | null = null;
      let closestDist = 3.2;
      npcInstances.forEach(({ spec, char, marker }, idx) => {
        marker.rotation.y = elapsed * 2.0 + idx;
        marker.position.y = 2.55 + Math.sin(elapsed * 2.8 + idx) * 0.12;
        char.headGroup.rotation.y = Math.sin(elapsed * 0.9 + idx) * 0.18;

        if (current.mode === 'explore') {
          const d = Math.hypot(
            player.group.position.x - spec.position[0],
            player.group.position.z - spec.position[1]
          );
          if (d < closestDist) {
            closestDist = d;
            closestNpc = spec;
          }
        }
      });

      const foundNpcId = closestNpc ? (closestNpc as NPCSpec).id : null;
      if (foundNpcId !== playerPhysics.nearbyNpcId) {
        playerPhysics.nearbyNpcId = foundNpcId;
        current.onNearbyNpcChange(closestNpc);
      }

      // Player Movement & Physics in Explore Mode
      if (current.mode === 'explore') {
        player.group.visible = true;
        const mInput = mobileInputRef.current;

        if (mInput.jump && playerPhysics.grounded) {
          playerPhysics.vy = 6.2;
          playerPhysics.grounded = false;
          mInput.jump = false;
          current.onJumpAudio();
        }

        if (Math.abs(mInput.moveX) > 0.05 || Math.abs(mInput.moveY) > 0.05) {
          walkTarget = null;
        }

        const forwardInput =
          (keys['KeyW'] || keys['ArrowUp'] ? 1 : 0) -
          (keys['KeyS'] || keys['ArrowDown'] ? 1 : 0) +
          mInput.moveY +
          touchMoveY;
        const strafeInput =
          (keys['KeyD'] || keys['ArrowRight'] ? 1 : 0) -
          (keys['KeyA'] || keys['ArrowLeft'] ? 1 : 0) +
          mInput.moveX +
          touchMoveX;

        const isSprinting = keys['ShiftLeft'] || keys['ShiftRight'];
        const moveSpeed = isSprinting ? 8.8 : 5.8;

        // Forward vector in XZ plane aligned with cameraYaw
        const forwardX = Math.sin(cameraYaw);
        const forwardZ = Math.cos(cameraYaw);
        const rightX = -Math.cos(cameraYaw);
        const rightZ = Math.sin(cameraYaw);

        _moveDir.set(
          forwardX * forwardInput + rightX * strafeInput,
          0,
          forwardZ * forwardInput + rightZ * strafeInput
        );

        // If no manual joystick/button input, follow tap-to-walk target if active
        if (_moveDir.lengthSq() <= 0.01 && walkTarget) {
          const dxTarget = walkTarget.x - player.group.position.x;
          const dzTarget = walkTarget.z - player.group.position.z;
          const distTarget = Math.hypot(dxTarget, dzTarget);
          if (distTarget > 0.45) {
            _moveDir.set(dxTarget / distTarget, 0, dzTarget / distTarget);
          } else {
            walkTarget = null;
          }
        }

        const moving = _moveDir.lengthSq() > 0.01;
        if (moving) {
          _moveDir.normalize();
          const nextX = player.group.position.x + _moveDir.x * moveSpeed * dt;
          const nextZ = player.group.position.z + _moveDir.z * moveSpeed * dt;

          // World perimeter clamp & AABB collision resolution
          let resolvedX = THREE.MathUtils.clamp(nextX, -24.5, 24.5);
          let resolvedZ = THREE.MathUtils.clamp(nextZ, -24.5, 24.5);

          for (let i = 0; i < OBSTACLES.length; i++) {
            const obs = OBSTACLES[i];
            const dx = resolvedX - obs.x;
            const dz = resolvedZ - obs.z;
            if (Math.abs(dx) < obs.rx && Math.abs(dz) < obs.rz) {
              const overlapX = obs.rx - Math.abs(dx);
              const overlapZ = obs.rz - Math.abs(dz);
              if (overlapX < overlapZ) {
                resolvedX = obs.x + (dx >= 0 ? obs.rx : -obs.rx);
              } else {
                resolvedZ = obs.z + (dz >= 0 ? obs.rz : -obs.rz);
              }
            }
          }

          player.group.position.x = resolvedX;
          player.group.position.z = resolvedZ;

          // Smooth character facing rotation
          const targetRot = Math.atan2(_moveDir.x, _moveDir.z);
          let diff = targetRot - player.group.rotation.y;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          player.group.rotation.y += diff * Math.min(1, dt * 12);

          playerPhysics.walkPhase += dt * (isSprinting ? 14 : 10);
          const swing = Math.sin(playerPhysics.walkPhase) * 0.6;
          player.leftLeg.rotation.x = swing;
          player.rightLeg.rotation.x = -swing;
          player.leftArm.rotation.x = -swing * 0.7;
          player.rightArm.rotation.x = swing * 0.7;
        } else {
          player.leftLeg.rotation.x = THREE.MathUtils.damp(player.leftLeg.rotation.x, 0, 10, dt);
          player.rightLeg.rotation.x = THREE.MathUtils.damp(player.rightLeg.rotation.x, 0, 10, dt);
          player.leftArm.rotation.x = THREE.MathUtils.damp(player.leftArm.rotation.x, 0, 10, dt);
          player.rightArm.rotation.x = THREE.MathUtils.damp(player.rightArm.rotation.x, 0, 10, dt);
        }

        // Vertical grounding & gravity
        const groundY = groundHeightAt(player.group.position.x, player.group.position.z);
        playerPhysics.vy -= 18 * dt;
        player.group.position.y += playerPhysics.vy * dt;
        if (player.group.position.y <= groundY) {
          player.group.position.y = groundY;
          playerPhysics.vy = 0;
          playerPhysics.grounded = true;
        }

        // Water hazard detection
        if (playerPhysics.waterCooldown > 0) {
          playerPhysics.waterCooldown -= dt;
        } else if (
          isWaterAt(player.group.position.x, player.group.position.z) &&
          player.group.position.y < -0.15
        ) {
          playerPhysics.waterCooldown = 2.0;
          player.group.position.set(0, 0.2, -0.5);
          playerPhysics.vy = 0;
          current.onWaterHazard();
        }

        // Third-person damped chase camera
        const camDist = 8.4;
        const horiz = Math.cos(cameraPitch) * camDist;
        const vert = Math.sin(cameraPitch) * camDist;
        _camTargetPos.set(
          player.group.position.x - Math.sin(cameraYaw) * horiz,
          player.group.position.y + 1.5 + vert,
          player.group.position.z - Math.cos(cameraYaw) * horiz
        );
        camera.position.x = THREE.MathUtils.damp(camera.position.x, _camTargetPos.x, 7.5, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _camTargetPos.y, 7.5, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _camTargetPos.z, 7.5, dt);

        _camLookAt.set(
          player.group.position.x,
          player.group.position.y + 1.4,
          player.group.position.z
        );
        _curLookAt.x = THREE.MathUtils.damp(_curLookAt.x, _camLookAt.x, 9, dt);
        _curLookAt.y = THREE.MathUtils.damp(_curLookAt.y, _camLookAt.y, 9, dt);
        _curLookAt.z = THREE.MathUtils.damp(_curLookAt.z, _camLookAt.z, 9, dt);
        camera.lookAt(_curLookAt);
      } else if (current.mode === 'quiz') {
        // Hide player character so Workbench & 3D Word Blocks are unobstructed
        player.group.visible = false;

        // Portrait-aware camera framing so all 3 3D Word Blocks fit in lower viewport on Android phones
        const portraitFactor = camera.aspect < 1 ? Math.min(2.15, 1.05 / Math.max(0.42, camera.aspect)) : 1;
        const camZ = -0.35 + (portraitFactor - 1) * 4.4;
        const camY = 3.65 + (portraitFactor - 1) * 2.2;
        const lookY = 1.52 + (portraitFactor - 1) * 1.15;

        _camTargetPos.set(0, camY, camZ);
        camera.position.x = THREE.MathUtils.damp(camera.position.x, _camTargetPos.x, 6, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _camTargetPos.y, 6, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _camTargetPos.z, 6, dt);

        _camLookAt.set(0, lookY, -4.0);
        _curLookAt.x = THREE.MathUtils.damp(_curLookAt.x, _camLookAt.x, 7, dt);
        _curLookAt.y = THREE.MathUtils.damp(_curLookAt.y, _camLookAt.y, 7, dt);
        _curLookAt.z = THREE.MathUtils.damp(_curLookAt.z, _camLookAt.z, 7, dt);
        camera.lookAt(_curLookAt);

        // Sync active 3D tool model and rotate gently
        syncQuizToolMesh(current.quizToolId);
        if (activeToolMesh) {
          activeToolMesh.rotation.y = Math.sin(elapsed * 0.7) * 0.25;
        }

        // Update 3D Word Blocks target positions (Tray vs Rack Slots) + Hint visibility
        LEVER_BLOCKS.forEach((b) => {
          const bGroup = quizArena.blockMeshes.get(b.id);
          const hMesh = quizArena.hintMeshes.get(b.id);
          if (!bGroup) return;

          const slotIdx = current.quizSlots.indexOf(b.id);
          const target =
            slotIdx !== -1 ? quizArena.slotPositions[slotIdx] : quizArena.trayPositions[b.id];
          const hoverLift = hoveredBlockId === b.id ? 0.14 : 0;

          bGroup.position.x = THREE.MathUtils.damp(bGroup.position.x, target.x, 12, dt);
          bGroup.position.y = THREE.MathUtils.damp(bGroup.position.y, target.y + hoverLift, 12, dt);
          bGroup.position.z = THREE.MathUtils.damp(bGroup.position.z, target.z, 12, dt);

          if (hMesh) {
            hMesh.visible = current.showQuizHints;
          }
        });

        // Color-code 3D Answer Rack pads on check
        quizArena.rackSlots.forEach((pad, idx) => {
          const mat = pad.material as THREE.MeshStandardMaterial;
          if (current.quizResultState === 'correct') {
            mat.color.setHex(0x059669);
          } else if (current.quizResultState === 'wrong') {
            mat.color.setHex(0xdc2626);
          } else if (current.quizSlots[idx]) {
            mat.color.setHex(0x475569);
          } else {
            mat.color.setHex(0x334155);
          }
        });
      } else {
        // MPI or Leaderboard view: gently orbit village overview
        player.group.visible = true;
        _camTargetPos.set(Math.sin(elapsed * 0.15) * 14, 9.5, Math.cos(elapsed * 0.15) * 14);
        camera.position.x = THREE.MathUtils.damp(camera.position.x, _camTargetPos.x, 4, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _camTargetPos.y, 4, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _camTargetPos.z, 4, dt);
        _curLookAt.set(0, 1.2, 0);
        camera.lookAt(_curLookAt);
      }

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    // 12. Full Resource Cleanup on Unmount
    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerCancel);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);

      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          m.geometry?.dispose();
          if (Array.isArray(m.material)) {
            m.material.forEach((mat) => mat.dispose());
          } else {
            m.material?.dispose();
          }
        }
      });
      envRT.dispose();
      renderer.dispose();
    };
  }, [mobileInputRef]);

  return (
    <div className="relative w-full h-full overflow-hidden bg-sky-200 touch-none">
      <div ref={mountRef} className="w-full h-full touch-none" />
      {touchStickUi && touchStickUi.active && (
        <div
          className="pointer-events-none fixed z-10 w-24 h-24 -ml-12 -mt-12 rounded-full border-2 border-amber-400/75 bg-slate-900/35 flex items-center justify-center"
          style={{ left: touchStickUi.originX, top: touchStickUi.originY }}
        >
          <div
            className="w-10 h-10 rounded-full bg-amber-400/90 shadow-lg"
            style={{ transform: `translate(${touchStickUi.dx}px, ${touchStickUi.dy}px)` }}
          />
        </div>
      )}
      {contextLost && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-950/90 text-white p-6 text-center z-20">
          <div className="max-w-md space-y-2">
            <h2 className="text-xl font-bold">Konteks Grafis 3D Terhenti Sementara</h2>
            <p className="text-sm text-slate-300">
              Sedang memulihkan tampilan dunia 3D Desa Mekanika. Silakan muat ulang halaman jika tidak pulih otomatis.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
