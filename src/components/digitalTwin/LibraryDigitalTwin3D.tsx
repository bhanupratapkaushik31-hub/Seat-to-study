import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import {
  Camera,
  Compass,
  Eye,
  EyeOff,
  Layers,
  Maximize2,
  RotateCcw,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { Floor, Seat, Zone } from '../../types/seatFinder';

interface LibraryDigitalTwin3DProps {
  floors: Floor[];
  zones: Zone[];
  seats: Seat[];
  selectedFloorId: string;
  selectedZoneId: string;
  selectedSeatId: string | null;
  onSelectFloor: (floorId: string) => void;
  onSelectZone: (zoneId: string) => void;
  onSelectSeat: (seat: Seat) => void;
  heightClass?: string;
  compactMode?: boolean;
  surfaceVariant?: 'light' | 'dark';
  matchingSeatIds?: Set<string>;
}

const SEAT_STATUS_COLORS: Record<Seat['status'], { hex: string; num: number; label: string }> = {
  available: { hex: '#39A879', num: 0x39a879, label: 'Available' },
  occupied: { hex: '#C87972', num: 0xc87972, label: 'Occupied' },
  reserved: { hex: '#C5A46D', num: 0xc5a46d, label: 'Reserved' },
  unavailable: { hex: '#777B75', num: 0x777b75, label: 'Unavailable' },
};

const SELECTED_COLOR = 0xf7f5ef;

function detectWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

export const LibraryDigitalTwin3D: React.FC<LibraryDigitalTwin3DProps> = ({
  floors,
  zones,
  seats,
  selectedFloorId,
  selectedZoneId,
  selectedSeatId,
  onSelectFloor,
  onSelectZone,
  onSelectSeat,
  heightClass = 'h-[470px] sm:h-[540px]',
  compactMode = false,
  surfaceVariant = 'light',
  matchingSeatIds,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [webglSupported] = useState<boolean>(() => detectWebGL());
  const [viewMode, setViewMode] = useState<'3d' | 'plan'>('3d');
  const [cameraPreset, setCameraPreset] = useState<'perspective' | 'top' | 'gallery'>('perspective');
  const [showLabels, setShowLabels] = useState(true);
  const [hoveredSeat, setHoveredSeat] = useState<{
    seat: Seat;
    x: number;
    y: number;
  } | null>(null);

  // Refs for syncing React props cleanly into Three.js loop without tearing down WebGL context
  const seatsRef = useRef<Seat[]>([]);
  const selectedSeatIdRef = useRef<string | null>(selectedSeatId);
  const onSelectSeatRef = useRef(onSelectSeat);
  const cameraTargetGoalRef = useRef<{ pos: THREE.Vector3; target: THREE.Vector3 } | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const seatMeshMapRef = useRef<
    Map<
      string,
      {
        beaconMat: THREE.MeshStandardMaterial;
        ringMat: THREE.MeshBasicMaterial;
        ringMesh: THREE.Mesh;
        occupantMesh: THREE.Group;
        seat: Seat;
      }
    >
  >(new Map());

  const floorZones = useMemo(
    () => zones.filter((z) => z.floorId === selectedFloorId),
    [zones, selectedFloorId]
  );

  const activeZone = useMemo(
    () => floorZones.find((z) => z.id === selectedZoneId) || floorZones[0],
    [floorZones, selectedZoneId]
  );

  const zoneSeats = useMemo(() => {
    if (!activeZone) return [];
    return seats
      .filter((s) => s.zoneId === activeZone.id)
      .sort((a, b) => a.seatNumber.localeCompare(b.seatNumber))
      .slice(0, 24);
  }, [seats, activeZone]);

  seatsRef.current = zoneSeats;
  selectedSeatIdRef.current = selectedSeatId;
  onSelectSeatRef.current = onSelectSeat;

  // Trigger smooth camera move when preset or floor changes
  useEffect(() => {
    const floorOffset =
      selectedFloorId === 'fl-2' ? 0.4 : selectedFloorId === 'fl-1' ? 0.2 : 0;
    if (cameraPreset === 'top') {
      cameraTargetGoalRef.current = {
        pos: new THREE.Vector3(0, 17.5, 0.5),
        target: new THREE.Vector3(0, 0, 0),
      };
    } else if (cameraPreset === 'gallery') {
      cameraTargetGoalRef.current = {
        pos: new THREE.Vector3(-9.5, 6.2 + floorOffset, 8.5),
        target: new THREE.Vector3(0.5, 1.0, -1.5),
      };
    } else {
      cameraTargetGoalRef.current = {
        pos: new THREE.Vector3(0.5, 10.5 + floorOffset, 13.5),
        target: new THREE.Vector3(0, 0.8, -0.5),
      };
    }
  }, [cameraPreset, selectedFloorId]);

  // Build & manage Three.js Architectural Scene
  useEffect(() => {
    if (!webglSupported || viewMode !== '3d') return;
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 500;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x172b25);
    scene.fog = new THREE.FogExp2(0x172b25, 0.015);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0.5, 10.5, 13.5);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.maxPolarAngle = Math.PI / 2.15;
    controls.minPolarAngle = 0.12;
    controls.minDistance = 6;
    controls.maxDistance = 24;
    controls.target.set(0, 0.8, -0.5);
    controlsRef.current = controls;

    // ── Architectural Lighting ──
    const ambient = new THREE.AmbientLight(0xf5f2ea, 0.55);
    scene.add(ambient);

    const sunLight = new THREE.DirectionalLight(0xfff1d6, 1.55);
    sunLight.position.set(-12, 14, 7);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    sunLight.shadow.camera.near = 2;
    sunLight.shadow.camera.far = 40;
    sunLight.shadow.camera.left = -12;
    sunLight.shadow.camera.right = 12;
    sunLight.shadow.camera.top = 12;
    sunLight.shadow.camera.bottom = -12;
    sunLight.shadow.bias = -0.0005;
    scene.add(sunLight);

    const galleryLight = new THREE.PointLight(0xffdfb0, 1.4, 24);
    galleryLight.position.set(0, 5.5, -5);
    scene.add(galleryLight);

    const fillLight = new THREE.DirectionalLight(0xa5c9d7, 0.45);
    fillLight.position.set(10, 8, 8);
    scene.add(fillLight);

    // ── Quiet Luxury Architectural Materials ──
    const stoneFloorMat = new THREE.MeshStandardMaterial({
      color: 0x35423b,
      roughness: 0.78,
      metalness: 0.05,
    });
    const walkwayMat = new THREE.MeshStandardMaterial({
      color: 0xa48259,
      roughness: 0.56,
      metalness: 0.05,
    });
    const oakTableMat = new THREE.MeshStandardMaterial({
      color: 0xc9a374,
      roughness: 0.45,
      metalness: 0.05,
    });
    const darkMetalMat = new THREE.MeshStandardMaterial({
      color: 0x193b32,
      roughness: 0.42,
      metalness: 0.55,
    });
    const bronzeMat = new THREE.MeshStandardMaterial({
      color: 0xc5a46d,
      roughness: 0.34,
      metalness: 0.72,
    });
    const concreteMat = new THREE.MeshStandardMaterial({
      color: 0x263a33,
      roughness: 0.84,
      metalness: 0.05,
    });
    const walnutShelfMat = new THREE.MeshStandardMaterial({
      color: 0x6b4d33,
      roughness: 0.52,
      metalness: 0.06,
    });
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0xdce7dc,
      transparent: true,
      opacity: 0.24,
      roughness: 0.1,
      metalness: 0.18,
    });

    // ── Floor Slab & Architectural Grid ──
    const floorMesh = new THREE.Mesh(new THREE.BoxGeometry(20, 0.4, 15), stoneFloorMat);
    floorMesh.position.set(0, -0.2, 0);
    floorMesh.receiveShadow = true;
    scene.add(floorMesh);

    const walkway = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.04, 13.8), walkwayMat);
    walkway.position.set(0, 0.02, 0);
    walkway.receiveShadow = true;
    scene.add(walkway);

    const gridHelper = new THREE.GridHelper(20, 20, 0x3b4449, 0x22282b);
    gridHelper.position.y = 0.015;
    scene.add(gridHelper);

    // ── Left Architectural Curtain Window Wall ──
    const windowWall = new THREE.Group();
    const windowPane = new THREE.Mesh(new THREE.BoxGeometry(0.12, 5.2, 14), glassMat);
    windowPane.position.set(-9.8, 2.6, 0);
    windowWall.add(windowPane);

    for (let z = -6.5; z <= 6.5; z += 2.6) {
      const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.24, 5.4, 0.16), darkMetalMat);
      mullion.position.set(-9.8, 2.7, z);
      mullion.castShadow = true;
      windowWall.add(mullion);
    }
    const sill = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.5, 14.4), concreteMat);
    sill.position.set(-9.8, 0.25, 0);
    windowWall.add(sill);
    scene.add(windowWall);

    // ── Curved Multi-Level Rear Bookshelves ──
    const galleryGroup = new THREE.Group();
    const bookColors = [0xc6a66b, 0x8d7b68, 0x414b50, 0x927a55, 0xd4ccb8, 0x5c666b];
    const arcCount = 15;
    for (let i = 0; i < arcCount; i++) {
      const t = (i / (arcCount - 1) - 0.5) * Math.PI * 0.72;
      const radius = 8.4;
      const x = Math.sin(t) * radius * 1.05;
      const z = -Math.cos(t) * 2.8 - 3.6;

      const bay = new THREE.Group();
      bay.position.set(x, 0, z);
      bay.rotation.y = -t * 0.65;

      // Shelf upright frame
      const frame = new THREE.Mesh(new THREE.BoxGeometry(1.15, 4.2, 0.45), walnutShelfMat);
      frame.position.y = 2.1;
      frame.castShadow = true;
      frame.receiveShadow = true;
      bay.add(frame);

      // Book tiers & warm shelf light bar
      for (let tier = 0; tier < 4; tier++) {
        const y = 0.65 + tier * 0.92;
        const bookStrip = new THREE.Mesh(
          new THREE.BoxGeometry(0.95, 0.52, 0.34),
          new THREE.MeshStandardMaterial({
            color: bookColors[(i + tier) % bookColors.length],
            roughness: 0.7,
          })
        );
        bookStrip.position.set(0, y, 0.12);
        bay.add(bookStrip);
      }

      const coveLight = new THREE.Mesh(
        new THREE.BoxGeometry(1.0, 0.06, 0.08),
        new THREE.MeshBasicMaterial({ color: 0xffe4b3 })
      );
      coveLight.position.set(0, 4.05, 0.24);
      bay.add(coveLight);

      galleryGroup.add(bay);
    }

    // Mezzanine glass railing when on 1st or 2nd floor
    if (selectedFloorId !== 'fl-g') {
      const glassRail = new THREE.Mesh(new THREE.BoxGeometry(16.5, 0.95, 0.08), glassMat);
      glassRail.position.set(0, 0.5, 5.8);
      scene.add(glassRail);
      const topRail = new THREE.Mesh(new THREE.BoxGeometry(16.5, 0.08, 0.12), bronzeMat);
      topRail.position.set(0, 0.98, 5.8);
      scene.add(topRail);
    }

    scene.add(galleryGroup);

    // ── Concrete Ceiling Structural Ribs ──
    for (let z = -4.5; z <= 4.5; z += 3.0) {
      const beam = new THREE.Mesh(new THREE.BoxGeometry(19.6, 0.25, 0.28), concreteMat);
      beam.position.set(0, 5.3, z);
      scene.add(beam);
    }

    // ── Study Tables, Partitions, and Interactive Seat Meshes ──
    const interactiveObjects: THREE.Object3D[] = [];
    const newSeatMap = new Map<
      string,
      {
        beaconMat: THREE.MeshStandardMaterial;
        ringMat: THREE.MeshBasicMaterial;
        ringMesh: THREE.Mesh;
        occupantMesh: THREE.Group;
        seat: Seat;
      }
    >();

    const isCollaborative = activeZone?.allowsGroups;
    const isLaptopZone = activeZone?.name.toLowerCase().includes('laptop');
    const rowZ = [-2.3, 0.8, 3.9];

    // Table structures (Left bay & Right bay per row)
    rowZ.forEach((zPos, rIdx) => {
      [-4.9, 4.9].forEach((xCenter) => {
        if (isCollaborative) {
          // Collaborative oval/wide wooden conference table
          const tbl = new THREE.Mesh(new THREE.CylinderGeometry(2.35, 2.35, 0.1, 24), oakTableMat);
          tbl.scale.set(1.4, 1, 0.72);
          tbl.position.set(xCenter, 0.75, zPos);
          tbl.castShadow = true;
          tbl.receiveShadow = true;
          scene.add(tbl);

          const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.45, 0.72, 16), darkMetalMat);
          pedestal.position.set(xCenter, 0.36, zPos);
          scene.add(pedestal);
        } else {
          // Long architectural reading table
          const top = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.1, 1.55), oakTableMat);
          top.position.set(xCenter, 0.75, zPos);
          top.castShadow = true;
          top.receiveShadow = true;
          scene.add(top);

          // Steel architectural legs
          [-2.9, 2.9].forEach((lx) => {
            const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.74, 1.35), darkMetalMat);
            leg.position.set(xCenter + lx, 0.37, zPos);
            leg.castShadow = true;
            scene.add(leg);
          });

          // Center privacy / acoustic glass divider for Individual & Laptop zones
          if (isLaptopZone || activeZone?.name.includes('Individual')) {
            const divider = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.36, 0.05), glassMat);
            divider.position.set(xCenter, 0.98, zPos);
            scene.add(divider);
          }

          // Brass architectural reading lamps along center spine
          [-1.6, 1.6].forEach((lampX) => {
            const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 0.42, 8), bronzeMat);
            stem.position.set(xCenter + lampX, 1.0, zPos);
            scene.add(stem);

            const shade = new THREE.Mesh(
              new THREE.BoxGeometry(0.55, 0.07, 0.16),
              bronzeMat
            );
            shade.position.set(xCenter + lampX, 1.22, zPos);
            scene.add(shade);

            const bulb = new THREE.Mesh(
              new THREE.BoxGeometry(0.48, 0.03, 0.1),
              new THREE.MeshBasicMaterial({ color: 0xffebb8 })
            );
            bulb.position.set(xCenter + lampX, 1.18, zPos);
            scene.add(bulb);
          });
        }
      });

      // Subtle architectural planter on central aisle
      if (rIdx < 3) {
        const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.24, 0.48, 12), concreteMat);
        pot.position.set(0, 0.24, zPos);
        pot.castShadow = true;
        scene.add(pot);

        const foliage = new THREE.Mesh(
          new THREE.DodecahedronGeometry(0.38, 1),
          new THREE.MeshStandardMaterial({ color: 0x3b6e52, roughness: 0.85 })
        );
        foliage.position.set(0, 0.65, zPos);
        foliage.castShadow = true;
        scene.add(foliage);
      }
    });

    // Place up to 24 clickable seats (8 per row)
    const currentSeats = seatsRef.current;
    currentSeats.forEach((seat, idx) => {
      const r = Math.floor(idx / 8);
      const c = idx % 8;
      if (r >= 3) return;

      const isLeft = c < 4;
      const localIdx = isLeft ? c : c - 4;
      const xBase = isLeft ? -7.3 : 2.5;
      const x = xBase + localIdx * 1.62;
      const zTable = rowZ[r];
      const zChair = zTable + 0.92;

      const seatGroup = new THREE.Group();
      seatGroup.position.set(x, 0, zChair);

      // Ergonomic chair
      const chairMat = new THREE.MeshStandardMaterial({
        color: 0x2a3136,
        roughness: 0.65,
      });
      const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.08, 0.52), chairMat);
      cushion.position.y = 0.46;
      cushion.castShadow = true;
      seatGroup.add(cushion);

      const backrest = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.56, 0.08), chairMat);
      backrest.position.set(0, 0.74, 0.24);
      backrest.castShadow = true;
      seatGroup.add(backrest);

      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.42, 8), darkMetalMat);
      post.position.y = 0.22;
      seatGroup.add(post);

      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.04, 12), darkMetalMat);
      base.position.y = 0.02;
      seatGroup.add(base);

      // Architectural Occupant Indicator (subtle laptop/silhouette when occupied)
      const occupantMesh = new THREE.Group();
      const laptop = new THREE.Mesh(
        new THREE.BoxGeometry(0.42, 0.24, 0.03),
        new THREE.MeshStandardMaterial({ color: 0xd9e2e8, roughness: 0.3, metalness: 0.4 })
      );
      laptop.position.set(0, 0.92, -0.62);
      laptop.rotation.x = -0.2;
      occupantMesh.add(laptop);
      occupantMesh.visible = seat.status === 'occupied';
      seatGroup.add(occupantMesh);

      // Desk Status Beacon Puck + Selection Halo Ring
      const statusColor = SEAT_STATUS_COLORS[seat.status].num;
      const isSelected = selectedSeatIdRef.current === seat.id;
      const beaconMat = new THREE.MeshStandardMaterial({
        color: isSelected ? SELECTED_COLOR : statusColor,
        emissive: isSelected ? SELECTED_COLOR : statusColor,
        emissiveIntensity: isSelected ? 0.95 : 0.45,
        roughness: 0.2,
      });
      const beacon = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.09, 20), beaconMat);
      beacon.position.set(0, 0.84, -0.82);
      seatGroup.add(beacon);

      const ringMat = new THREE.MeshBasicMaterial({
        color: SELECTED_COLOR,
        transparent: true,
        opacity: isSelected ? 0.9 : 0,
        side: THREE.DoubleSide,
      });
      const ringMesh = new THREE.Mesh(new THREE.RingGeometry(0.24, 0.34, 28), ringMat);
      ringMesh.rotation.x = -Math.PI / 2;
      ringMesh.position.set(0, 0.82, -0.82);
      seatGroup.add(ringMesh);

      // Generous invisible hit collider for effortless clicking
      const hitMesh = new THREE.Mesh(
        new THREE.BoxGeometry(1.15, 1.35, 1.5),
        new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
      );
      hitMesh.position.set(0, 0.65, -0.35);
      hitMesh.userData = { seatId: seat.id };
      seatGroup.add(hitMesh);
      interactiveObjects.push(hitMesh);

      scene.add(seatGroup);
      newSeatMap.set(seat.id, {
        beaconMat,
        ringMat,
        ringMesh,
        occupantMesh,
        seat,
      });
    });

    seatMeshMapRef.current = newSeatMap;

    // ── Raycasting for Click & Hover ──
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };

    const getHitSeat = (clientX: number, clientY: number): Seat | null => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(interactiveObjects, false);
      if (hits.length > 0) {
        const sId = hits[0].object.userData.seatId as string;
        return seatsRef.current.find((s) => s.id === sId) || null;
      }
      return null;
    };

    const handlePointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const handlePointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (dist > 6) return; // Was dragging camera orbit, not clicking seat
      const hit = getHitSeat(e.clientX, e.clientY);
      if (hit) {
        onSelectSeatRef.current(hit);
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      const hit = getHitSeat(e.clientX, e.clientY);
      const rect = renderer.domElement.getBoundingClientRect();
      if (hit) {
        renderer.domElement.style.cursor = 'pointer';
        setHoveredSeat({
          seat: hit,
          x: e.clientX - rect.left,
          y: e.clientY - rect.top,
        });
      } else {
        renderer.domElement.style.cursor = 'grab';
        setHoveredSeat(null);
      }
    };

    renderer.domElement.addEventListener('pointerdown', handlePointerDown);
    renderer.domElement.addEventListener('pointerup', handlePointerUp);
    renderer.domElement.addEventListener('pointermove', handlePointerMove);

    // ResizeObserver
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = entry.contentRect.width;
        const h = entry.contentRect.height;
        if (w > 0 && h > 0) {
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h);
        }
      }
    });
    resizeObserver.observe(container);

    // Animation loop
    let animId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      // Smooth camera transition toward preset target if requested
      if (cameraTargetGoalRef.current) {
        camera.position.lerp(cameraTargetGoalRef.current.pos, 0.08);
        controls.target.lerp(cameraTargetGoalRef.current.target, 0.08);
        if (camera.position.distanceTo(cameraTargetGoalRef.current.pos) < 0.08) {
          cameraTargetGoalRef.current = null;
        }
      }

      // Pulse ring on selected seat
      seatMeshMapRef.current.forEach((entry, sId) => {
        if (sId === selectedSeatIdRef.current) {
          const s = 1 + Math.sin(elapsed * 4.2) * 0.16;
          entry.ringMesh.scale.set(s, s, 1);
        }
      });

      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener('pointerup', handlePointerUp);
      renderer.domElement.removeEventListener('pointermove', handlePointerMove);
      controls.dispose();
      renderer.dispose();
    };
  }, [webglSupported, viewMode, selectedFloorId, activeZone?.id]);

  // Sync live seat status/selection changes without rebuilding the 3D scene
  useEffect(() => {
    seatMeshMapRef.current.forEach((entry, sId) => {
      const updated = seats.find((s) => s.id === sId);
      if (updated) {
        entry.seat = updated;
        entry.occupantMesh.visible = updated.status === 'occupied';
        const isSel = selectedSeatId === sId;
        const baseColor = SEAT_STATUS_COLORS[updated.status].num;
        entry.beaconMat.color.setHex(isSel ? SELECTED_COLOR : baseColor);
        entry.beaconMat.emissive.setHex(isSel ? SELECTED_COLOR : baseColor);
        entry.beaconMat.emissiveIntensity = isSel ? 0.95 : 0.45;
        entry.ringMat.opacity = isSel ? 0.9 : 0;
      }
    });
  }, [seats, selectedSeatId]);

  const handleZoomStep = (factor: number) => {
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl) return;
    const dir = new THREE.Vector3().subVectors(cam.position, ctrl.target);
    dir.multiplyScalar(factor);
    const nextDist = dir.length();
    if (nextDist >= 5.5 && nextDist <= 24) {
      cam.position.copy(ctrl.target).add(dir);
    }
  };

  const isDark = surfaceVariant === 'dark';

  return (
    <div className="flex flex-col select-none">
      {/* Top Floating Architectural Floor, Zone & View Switcher */}
      {!compactMode && (
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            {/* Floor Selector */}
            <div
              className={`inline-flex rounded-full border p-1 ${
                isDark
                  ? 'border-white/15 bg-[#1B2C26]'
                  : 'border-[#E5E0D5] bg-white'
              }`}
            >
              {floors
                .filter((f) => f.isActive)
                .sort((a, b) => a.order - b.order)
                .map((fl) => {
                  const active = fl.id === selectedFloorId;
                  return (
                    <button
                      key={fl.id}
                      type="button"
                      onClick={() => onSelectFloor(fl.id)}
                      className={`tactile-btn rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                        active
                          ? 'bg-[#C5A46D] text-[#193B32] shadow-xs'
                          : isDark
                            ? 'text-[#DCE7DC]/80 hover:text-white'
                            : 'text-[#777B75] hover:text-[#193B32]'
                      }`}
                    >
                      {fl.name}
                    </button>
                  );
                })}
            </div>

            {/* 3D View / Floor Plan Toggle */}
            <div
              className={`inline-flex rounded-full border p-1 ${
                isDark
                  ? 'border-white/15 bg-[#1B2C26]'
                  : 'border-[#E5E0D5] bg-white'
              }`}
            >
              {(
                [
                  { key: '3d', label: '3D View' },
                  { key: 'plan', label: 'Floor Plan' },
                ] as const
              ).map((m) => (
                <button
                  key={m.key}
                  type="button"
                  onClick={() => setViewMode(m.key)}
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-all ${
                    viewMode === m.key
                      ? 'bg-[#193B32] text-[#F7F5EF] ring-1 ring-[#C5A46D]/40'
                      : isDark
                        ? 'text-[#DCE7DC]/75 hover:text-white'
                        : 'text-[#777B75] hover:text-[#193B32]'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {/* Zone Selector */}
          <div className="flex flex-wrap items-center gap-1.5">
            {floorZones.map((zone) => {
              const active = zone.id === activeZone?.id;
              return (
                <button
                  key={zone.id}
                  type="button"
                  onClick={() => onSelectZone(zone.id)}
                  className={`tactile-btn rounded-full border px-3 py-1.5 text-xs font-semibold transition-all ${
                    active
                      ? 'border-[#193B32] bg-[#193B32] text-[#F7F5EF]'
                      : isDark
                        ? 'border-white/12 bg-[#1B2C26] text-[#DCE7DC]/80 hover:border-[#C5A46D]'
                        : 'border-[#E5E0D5] bg-white text-[#30483B] hover:border-[#C5A46D]'
                  }`}
                >
                  {zone.name}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Interactive 3D Viewport OR Quiet Luxury 2D Architectural Floor Plan */}
      <div
        className={`relative w-full overflow-hidden rounded-2xl border shadow-lg ${heightClass} ${
          isDark ? 'border-white/15 bg-[#172B25]' : 'border-[#E5E0D5] bg-[#172B25]'
        }`}
      >
        {viewMode === '3d' && webglSupported ? (
          <div ref={containerRef} className="h-full w-full" />
        ) : (
          /* Quiet Luxury Interactive 2D Architectural Floor Plan */
          <div className="flex h-full flex-col justify-between overflow-y-auto bg-[#FBF9F4] p-5 text-[#193B32]">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E0D5] pb-3">
              <div>
                <p className="text-[10px] font-semibold tracking-widest text-[#C5A46D] uppercase">
                  Architectural 2D Floor Plan
                </p>
                <h3 className="font-editorial text-xl font-semibold text-[#193B32]">
                  {floors.find((f) => f.id === selectedFloorId)?.name} · {activeZone?.name}
                </h3>
              </div>
              <span className="rounded-full border border-[#DCE7DC] bg-[#EEF4EE] px-3 py-1 text-[11px] font-semibold text-[#193B32]">
                Window Wall (North Daylight)
              </span>
            </div>

            <div className="my-auto grid grid-cols-1 gap-4 py-4 md:grid-cols-2">
              {[0, 1, 2].map((rowIndex) => {
                const rowSeats = zoneSeats.slice(rowIndex * 8, rowIndex * 8 + 8);
                if (rowSeats.length === 0) return null;
                return (
                  <React.Fragment key={rowIndex}>
                    {[0, 4].map((offset) => {
                      const baySeats = rowSeats.slice(offset, offset + 4);
                      if (baySeats.length === 0) return null;
                      return (
                        <div
                          key={`${rowIndex}-${offset}`}
                          className="rounded-2xl border border-[#E5E0D5] bg-white p-3.5 shadow-xs"
                        >
                          <div className="mb-2.5 flex items-center justify-between text-[10px] font-semibold tracking-wider text-[#777B75] uppercase">
                            <span>
                              Oak Bay {rowIndex + 1}
                              {offset === 0 ? 'W (Window)' : 'E (Gallery)'}
                            </span>
                            <span>{activeZone?.allowsGroups ? 'Group Table' : 'Study Desk'}</span>
                          </div>
                          <div className="grid grid-cols-4 gap-2">
                            {baySeats.map((s) => {
                              const isSel = selectedSeatId === s.id;
                              const isDimmed = matchingSeatIds ? !matchingSeatIds.has(s.id) : false;
                              const c = SEAT_STATUS_COLORS[s.status];
                              return (
                                <button
                                  key={s.id}
                                  type="button"
                                  onClick={() => onSelectSeat(s)}
                                  className={`tactile-btn flex flex-col items-center justify-center rounded-xl border py-2.5 text-xs font-semibold transition-all ${
                                    isSel
                                      ? 'border-[#193B32] bg-[#193B32] text-[#F7F5EF] ring-2 ring-[#C5A46D]'
                                      : 'border-[#E5E0D5] bg-[#F7F5EF] text-[#193B32] hover:border-[#C5A46D]'
                                  } ${isDimmed ? 'opacity-35' : ''}`}
                                >
                                  <span
                                    className="mb-1 h-2.5 w-2.5 rounded-full"
                                    style={{ backgroundColor: c.hex }}
                                  />
                                  <span className="tabular-nums">{s.seatNumber}</span>
                                  <span className="text-[9px] opacity-70">
                                    {s.facilities.power ? 'Power' : s.facilities.window ? 'Window' : 'Desk'}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </React.Fragment>
                );
              })}
            </div>
          </div>
        )}

        {/* Top-Left HUD: Live Telemetry */}
        {viewMode === '3d' && webglSupported && (
          <div className="pointer-events-none absolute top-3.5 left-3.5 z-20 rounded-xl border border-[#C5A46D]/35 bg-[#193B32]/88 px-3.5 py-2 text-[#F7F5EF] backdrop-blur-md">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#39A879]" />
              <span className="text-[11px] font-semibold tracking-wider uppercase">
                {floors.find((f) => f.id === selectedFloorId)?.name}
              </span>
            </div>
            <p className="mt-0.5 text-[11px] text-[#DCE7DC]/80">
              {activeZone?.name} · {zoneSeats.filter((s) => s.status === 'available').length}/
              {zoneSeats.length} desks open
            </p>
          </div>
        )}

        {/* Top-Right HUD: Camera View Presets */}
        {!compactMode && viewMode === '3d' && webglSupported && (
          <div className="absolute top-3.5 right-3.5 z-20 flex items-center gap-1 rounded-xl border border-white/15 bg-[#193B32]/88 p-1 backdrop-blur-md">
            {(
              [
                { key: 'perspective', label: 'Perspective', Icon: Camera },
                { key: 'top', label: 'Top View', Icon: Compass },
                { key: 'gallery', label: 'Gallery', Icon: Layers },
              ] as const
            ).map(({ key, label, Icon }) => (
              <button
                key={key}
                type="button"
                onClick={() => setCameraPreset(key)}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                  cameraPreset === key
                    ? 'bg-[#C5A46D] text-[#193B32]'
                    : 'text-[#DCE7DC] hover:text-white'
                }`}
              >
                <Icon className="h-3 w-3" />
                <span className="hidden sm:inline">{label}</span>
              </button>
            ))}
          </div>
        )}

        {/* Bottom-Left HUD: Zoom & Reset */}
        {!compactMode && viewMode === '3d' && webglSupported && (
          <div className="absolute bottom-3.5 left-3.5 z-20 flex items-center gap-1 rounded-xl border border-white/15 bg-[#193B32]/88 p-1 backdrop-blur-md">
            <button
              type="button"
              onClick={() => handleZoomStep(0.84)}
              aria-label="Zoom In"
              className="rounded-lg p-1.5 text-[#F7F5EF] hover:bg-white/10"
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => handleZoomStep(1.18)}
              aria-label="Zoom Out"
              className="rounded-lg p-1.5 text-[#F7F5EF] hover:bg-white/10"
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setCameraPreset('perspective')}
              aria-label="Reset Camera"
              className="rounded-lg p-1.5 text-[#F7F5EF] hover:bg-white/10"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* Bottom-Right Seat Index Toggle */}
        {!compactMode && (
          <div className="absolute right-3.5 bottom-3.5 z-20 flex items-center gap-2 rounded-xl border border-white/15 bg-[#193B32]/88 px-3 py-1.5 text-[#F7F5EF] backdrop-blur-md">
            <button
              type="button"
              onClick={() => setShowLabels((v) => !v)}
              className="inline-flex items-center gap-1.5 text-[11px] font-semibold hover:text-[#C5A46D]"
            >
              {showLabels ? <Eye className="h-3.5 w-3.5 text-[#C5A46D]" /> : <EyeOff className="h-3.5 w-3.5" />}
              <span>{showLabels ? 'Hide Index' : 'Seat Index'}</span>
            </button>
            {viewMode === '3d' && (
              <>
                <span className="text-white/25">|</span>
                <span className="inline-flex items-center gap-1 text-[10px] text-[#DCE7DC]/80">
                  <Maximize2 className="h-3 w-3" />
                  Drag to orbit
                </span>
              </>
            )}
          </div>
        )}

        {/* Hover Tooltip */}
        {hoveredSeat && viewMode === '3d' && (
          <div
            className="pointer-events-none absolute z-30 rounded-xl border border-[#C5A46D]/45 bg-[#193B32]/95 px-3 py-2 text-xs text-[#F7F5EF] shadow-xl backdrop-blur-md"
            style={{
              left: Math.min(hoveredSeat.x + 14, 520),
              top: Math.max(hoveredSeat.y - 48, 12),
            }}
          >
            <div className="flex items-center gap-2">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: SEAT_STATUS_COLORS[hoveredSeat.seat.status].hex }}
              />
              <span className="font-semibold">Seat {hoveredSeat.seat.seatNumber}</span>
              <span className="text-[11px] capitalize text-[#C5A46D]">
                {hoveredSeat.seat.status}
              </span>
            </div>
            <p className="mt-0.5 text-[10px] text-[#DCE7DC]/80">
              {activeZone?.name} · {hoveredSeat.seat.facilities.power ? 'Power Outlet' : 'Standard'}
              {hoveredSeat.seat.facilities.window ? ' · Window' : ''}
            </p>
          </div>
        )}
      </div>

      {/* Synchronized Seat Index Strip & Legend */}
      {!compactMode && (
        <div className="mt-3 space-y-2.5">
          {showLabels && viewMode === '3d' && (
            <div
              className={`rounded-2xl border p-3.5 ${
                isDark
                  ? 'border-white/12 bg-[#1B2C26] text-[#F7F5EF]'
                  : 'border-[#E5E0D5] bg-white text-[#193B32]'
              }`}
            >
              <div className="mb-2 flex items-center justify-between text-[11px]">
                <span className="font-semibold tracking-wider uppercase opacity-75">
                  Direct Seat Selector — {activeZone?.name}
                </span>
                <span className="opacity-65">Click any seat to inspect</span>
              </div>
              <div className="grid grid-cols-6 gap-1.5 sm:grid-cols-8 md:grid-cols-12">
                {zoneSeats.map((s) => {
                  const isSel = selectedSeatId === s.id;
                  const isDimmed = matchingSeatIds ? !matchingSeatIds.has(s.id) : false;
                  const c = SEAT_STATUS_COLORS[s.status];
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => onSelectSeat(s)}
                      className={`tactile-btn flex items-center justify-center gap-1.5 rounded-xl border py-1.5 text-[11px] font-semibold transition-all ${
                        isSel
                          ? 'border-[#193B32] bg-[#193B32] text-[#F7F5EF] ring-2 ring-[#C5A46D]'
                          : isDark
                            ? 'border-white/10 bg-[#13211D] text-[#F7F5EF] hover:border-[#C5A46D]'
                            : 'border-[#E5E0D5] bg-[#F7F5EF] text-[#193B32] hover:border-[#C5A46D]'
                      } ${isDimmed ? 'opacity-35' : ''}`}
                    >
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: c.hex }}
                      />
                      <span>{s.seatNumber}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Status Legend */}
          <div
            className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-2.5 text-xs ${
              isDark
                ? 'border-white/12 bg-[#1B2C26] text-[#F7F5EF]'
                : 'border-[#E5E0D5] bg-white text-[#193B32]'
            }`}
          >
            <div className="flex flex-wrap items-center gap-5">
              {(
                Object.entries(SEAT_STATUS_COLORS) as [
                  Seat['status'],
                  (typeof SEAT_STATUS_COLORS)['available'],
                ][]
              ).map(([key, meta]) => (
                <div key={key} className="flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: meta.hex }}
                  />
                  <span className="font-medium">{meta.label}</span>
                </div>
              ))}
            </div>
            <span className="text-[11px] opacity-65">
              Demonstration mode · Live admin status sync
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
