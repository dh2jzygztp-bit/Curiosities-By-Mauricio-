// Tiny procedural environment maps (PMREM) so wet surfaces get real glints instead of flat plastic.
import { THREE, V3 } from './util.js';
export function envMap(renderer, { sky = 0x3a0a0a, horizon = 0x200505, ground = 0x080101, panels = [] } = {}) {
  const s = new THREE.Scene();
  const geo = new THREE.SphereGeometry(50, 48, 24), p = geo.attributes.position, col = [];
  const cs = new THREE.Color(sky), ch = new THREE.Color(horizon), cg = new THREE.Color(ground), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 50; if (y > 0) c.copy(ch).lerp(cs, Math.pow(y, .7)); else c.copy(ch).lerp(cg, Math.pow(-y, .5)); col.push(c.r, c.g, c.b); }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  s.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
  for (const [dir, color, w, h, k] of panels) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k ?? 4), side: THREE.DoubleSide }));
    m.position.copy(V3(...dir).normalize().multiplyScalar(40)); m.lookAt(0, 0, 0); s.add(m);
  }
  const pm = new THREE.PMREMGenerator(renderer); const rt = pm.fromScene(s, .015); pm.dispose();
  return rt.texture;
}
