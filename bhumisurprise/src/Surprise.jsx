import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import Hearts from "./Hearts.jsx";

const clamp = (x) => Math.min(1, Math.max(0, x));
const ease = (t) => 1 - Math.pow(1 - t, 3);

function petalGeo(len, wid) {
  const g = new THREE.PlaneGeometry(wid, len, 10, 20);
  const p = g.attributes.position;
  const cols = [];
  const a = new THREE.Color("#fff6d6"), b = new THREE.Color("#ffe3ee"), c = new THREE.Color("#ff8fba");
  for (let i = 0; i < p.count; i++) {
    const t = (p.getY(i) + len / 2) / len;
    const w = Math.pow(Math.sin(Math.PI * Math.pow(t, 0.75)), 0.8);
    const x = p.getX(i) * w;
    p.setX(i, x);
    p.setY(i, t * len);
    p.setZ(i, t * t * len * 0.35 + Math.pow(x / wid, 2) * 0.25);
    const col = t < 0.3 ? a.clone().lerp(b, t / 0.3) : b.clone().lerp(c, (t - 0.3) / 0.7);
    cols.push(col.r, col.g, col.b);
  }
  g.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3));
  g.computeVertexNormals();
  return g;
}

function makeLily(geo, mat, stemMat) {
  const lily = new THREE.Group();
  const petals = [];
  for (let ring = 0; ring < 2; ring++)
    for (let i = 0; i < 3; i++) {
      const holder = new THREE.Group();
      holder.rotation.y = (i / 3) * Math.PI * 2 + ring * (Math.PI / 3);
      const m = new THREE.Mesh(geo, mat);
      m.userData = { open: ring ? 0.95 : 1.2, delay: ring * 0.25 + i * 0.06 };
      holder.add(m); lily.add(holder); petals.push(m);
    }
  const anther = new THREE.MeshStandardMaterial({ color: "#ff9a3c", roughness: 0.6 });
  const fil = new THREE.MeshStandardMaterial({ color: "#fff2c8" });
  for (let i = 0; i < 6; i++) {
    const h = new THREE.Group();
    h.rotation.y = (i / 6) * Math.PI * 2;
    h.rotation.x = 0.25 + (i % 2) * 0.12;
    const s = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.6, 6), fil);
    s.position.y = 0.8;
    const t = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 8), anther);
    t.scale.set(0.6, 1.6, 0.6); t.position.y = 1.6;
    h.add(s, t); lily.add(h);
  }
  const stemCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.2, -3, 0), new THREE.Vector3(-0.2, -6, 0), new THREE.Vector3(0, -10, 0),
  ]);
  const stem = new THREE.Mesh(new THREE.TubeGeometry(stemCurve, 24, 0.06, 8), stemMat);
  const wrap = new THREE.Group();
  wrap.add(lily);
  return { wrap, lily, petals, stem };
}

export default function Surprise() {
  const mount = useRef(null);
  const [run, setRun] = useState(0);
  const [show, setShow] = useState(false);
  const [msg, setMsg] = useState({ name: "Bhumi", line: "I love you" });

  useEffect(() => {
    fetch("/api/message").then((r) => r.json()).then(setMsg).catch(() => {});
  }, []);

  useEffect(() => {
    setShow(false);
    const timer = setTimeout(() => setShow(true), 2200);
    const el = mount.current;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
    el.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);

    scene.add(new THREE.AmbientLight("#ffd9e8", 0.9));
    const l1 = new THREE.PointLight("#ff7eb3", 60, 40); l1.position.set(-5, 5, 8);
    const l2 = new THREE.PointLight("#ffe4a8", 50, 40); l2.position.set(6, 3, 8);
    scene.add(l1, l2);

    const geo = petalGeo(2.4, 1.0);
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.55, emissive: "#ff6fa5", emissiveIntensity: 0.12 });
    const stemMat = new THREE.MeshStandardMaterial({ color: "#6fae7a", roughness: 0.7 });

    const spec = [
      { x: 0, y: 0.6, s: 1.15, d: 0.2 }, { x: -3.4, y: -1.3, s: 0.85, d: 0.9 }, { x: 3.4, y: -1.0, s: 0.85, d: 1.3 },
      { x: -6, y: -2.6, s: 0.65, d: 1.8 }, { x: 6, y: -2.4, s: 0.65, d: 2.1 },
    ];
    const lilies = spec.map((p, i) => {
      const L = makeLily(geo, mat, stemMat);
      L.wrap.position.set(p.x, p.y, 0);
      L.wrap.scale.setScalar(p.s);
      L.lily.rotation.set(0.45, 0, (i % 2 ? -1 : 1) * 0.15);
      L.wrap.add(L.stem);
      scene.add(L.wrap);
      return { ...L, ...p, i };
    });

    const N = 220, pos = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) { pos[i * 3] = (Math.random() - 0.5) * 20; pos[i * 3 + 1] = (Math.random() - 0.5) * 14; pos[i * 3 + 2] = Math.random() * 6 - 2; }
    const pg = new THREE.BufferGeometry(); pg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const pts = new THREE.Points(pg, new THREE.PointsMaterial({ color: "#ffd6e8", size: 0.09, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false }));
    scene.add(pts);

    const resize = () => {
      const w = el.clientWidth, h = el.clientHeight;
      renderer.setSize(w, h); camera.aspect = w / h;
      camera.position.set(0, 1, w / h < 0.8 ? 19 : 12); camera.lookAt(0, -0.5, 0);
      camera.updateProjectionMatrix();
    };
    resize(); window.addEventListener("resize", resize);

    const clock = new THREE.Clock(); let raf;
    const tick = () => {
      const t = clock.getElapsedTime();
      lilies.forEach((L) => {
        const k = ease(clamp((t - L.d) / 3.8));
        L.lily.scale.setScalar(0.25 + 0.75 * k);
        L.wrap.rotation.z = Math.sin(t * 0.8 + L.i) * 0.03;
        L.petals.forEach((m) => {
          const pk = ease(clamp((t - L.d - m.userData.delay) / 3.5));
          m.rotation.x = 0.06 + (m.userData.open - 0.06) * pk + Math.sin(t * 1.2 + L.i) * 0.02 * pk;
        });
      });
      const a = pg.attributes.position;
      for (let i = 0; i < N; i++) { let y = a.getY(i) + 0.004 + (i % 5) * 0.0008; if (y > 7) y = -7; a.setY(i, y); a.setX(i, a.getX(i) + Math.sin(t + i) * 0.0015); }
      a.needsUpdate = true;
      renderer.render(scene, camera);
      raf = requestAnimationFrame(tick);
    };
    tick();

    return () => {
      clearTimeout(timer); cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      renderer.dispose(); el.removeChild(renderer.domElement);
    };
  }, [run]);

  const letters = (s, off) => s.split("").map((c, i) => (
    <span key={i} className="ltr" style={{ animationDelay: `${off + i * 0.09}s` }}>{c === " " ? "\u00A0" : c}</span>
  ));

  return (
    <div className="scene">
      <Hearts interval={280} />
      <div className="three" ref={mount} />
      {show && (
        <div className="love" key={run}>
          <div className="script big">{letters(msg.line, 0)}</div>
          <div className="script big name">{letters(msg.name, 1)} <span className="beat">💗</span></div>
        </div>
      )}
      <button className="replay" onClick={() => setRun((r) => r + 1)}>🌷 bloom again</button>
    </div>
  );
}
