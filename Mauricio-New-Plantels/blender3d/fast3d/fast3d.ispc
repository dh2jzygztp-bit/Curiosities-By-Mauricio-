// fast3d.ispc: a small path tracer for the channel's 3D videos. Same lights, materials and bounces as the Cycles set-up of b3.py, but every pixel
// is seen 4 to 16 times (clean edges) and every light is asked at every sample (little noise). Built and called by fast3d.cpp / fast.py.
#include "embree4/rtcore.isph"
typedef float<3> f3;

struct Mat { float col[3]; float rough, ior, coat, sheen, emit, bump, coatr; float bsc[3]; int flat, vcol; float Es[33]; };
struct Light { float c[3], u[3], v[3], n[3], L[3]; float hu, hv, area; };
struct Obj { float inv[12]; unsigned int skip; int col0; };
struct Scene {
  RTCScene scene; const float * uniform V; const int * uniform T; const float * uniform TN; const float * uniform TC; const int * uniform TO; const int * uniform TM; const Mat * uniform mats; const Light * uniform lights; const Obj * uniform objs;
  int nlights, W, H, bounces; float cam[3], cx[3], cy[3], cz[3]; float world[3]; float foot; int seed; const float * uniform bn; float sx[16], sy[16]; float tint[3]; int inkfirst;
};
static inline float dot(f3 a, f3 b) { return a.x*b.x+a.y*b.y+a.z*b.z; }
static inline f3 cross(f3 a, f3 b) { f3 r = {a.y*b.z-a.z*b.y, a.z*b.x-a.x*b.z, a.x*b.y-a.y*b.x}; return r; }
static inline f3 norm(f3 a) { return a*(1.f/sqrt(max(dot(a, a), 1e-20f))); }
static inline float mx(f3 a) { return max(a.x, max(a.y, a.z)); }
static inline float lum(f3 a) { return .2126f*a.x+.7152f*a.y+.0722f*a.z; }
static inline float sat(float x) { return clamp(x, 0.f, 1.f); }
static inline float frac(float x) { return x-floor(x); }
static inline f3 g3(const uniform float * uniform p, int i) { f3 r = {p[i], p[i+1], p[i+2]}; return r; }
static inline f3 u3(const uniform float p[3]) { f3 r = {p[0], p[1], p[2]}; return r; }

static inline void ray(RTCRayHit &r, f3 o, f3 d, float t0, float t1, uniform unsigned int mask) {
  r.ray.org_x = o.x; r.ray.org_y = o.y; r.ray.org_z = o.z; r.ray.tnear = t0; r.ray.dir_x = d.x; r.ray.dir_y = d.y; r.ray.dir_z = d.z; r.ray.time = 0; r.ray.tfar = t1; r.ray.mask = mask; r.ray.id = 0; r.ray.flags = 0; r.hit.geomID = RTC_INVALID_GEOMETRY_ID; r.hit.primID = RTC_INVALID_GEOMETRY_ID; r.hit.instID[0] = RTC_INVALID_GEOMETRY_ID;
}
static inline bool blocked(const uniform Scene &S, f3 o, f3 d, float t1, uniform bool coherent) {
  RTCRay r; r.org_x = o.x; r.org_y = o.y; r.org_z = o.z; r.tnear = 0; r.dir_x = d.x; r.dir_y = d.y; r.dir_z = d.z; r.time = 0; r.tfar = t1; r.mask = 1; r.id = 0; r.flags = 0;
  uniform RTCOccludedArguments a; rtcInitOccludedArguments(&a); a.flags = coherent ? RTC_RAY_QUERY_FLAG_COHERENT : RTC_RAY_QUERY_FLAG_INCOHERENT; rtcOccludedV(S.scene, &r, &a); return r.tfar < 0;
}

// ---------------------------------------------------------------- what is seen through every point of every pixel
static inline f3 primdir(const uniform Scene &S, float px, float py) { return norm(u3(S.cx)*(px-.5f*S.W)+u3(S.cy)*(.5f*S.H-py)+u3(S.cz)); }
static inline void look(const uniform Scene &S, float px, float py, unsigned int &prim, float &u, float &v, float &t) {
  RTCRayHit r; ray(r, u3(S.cam), primdir(S, px, py), 0.01f, 1e9f, 3); uniform RTCIntersectArguments a; rtcInitIntersectArguments(&a); a.flags = RTC_RAY_QUERY_FLAG_COHERENT; rtcIntersectV(S.scene, &r, &a);
  u = r.hit.u; v = r.hit.v; t = r.ray.tfar;
  if (r.hit.geomID == RTC_INVALID_GEOMETRY_ID) { prim = 0xFFFFFFFF; t = 1e4f; } else if (r.hit.geomID == 1) prim = 0x80000000|r.hit.primID; else prim = r.hit.primID;
}
export void primary(const uniform Scene &S, uniform int y0, uniform int y1, uniform int s, uniform unsigned int prim[], uniform float U[], uniform float V[], uniform float T[]) {
  foreach_tiled (y = y0 ... y1, x = 0 ... S.W) { unsigned int p; float u, v, t; look(S, x+S.sx[s], y+S.sy[s], p, u, v, t); int i = y*S.W+x; prim[i] = p; U[i] = u; V[i] = v; T[i] = t; }
}
export void more(const uniform Scene &S, uniform int n, const uniform int pix[], uniform int s0, uniform int s1, uniform unsigned int prim[], uniform float U[], uniform float V[]) {   // extra points for the pixels on an edge: result [i*16+s]
  for (uniform int s = s0; s < s1; s++) foreach (i = 0 ... n) { unsigned int p; float u, v, t; int q = pix[i]; look(S, (q%S.W)+S.sx[s], (q/S.W)+S.sy[s], p, u, v, t); int k = i*16+s; prim[k] = p; U[k] = u; V[k] = v; }
}
export void ids(const uniform Scene &S, uniform int n, const uniform unsigned int prim[], uniform int id[]) {   // object (and material) of every point; ink of every object apart
  foreach (i = 0 ... n) { unsigned int p = prim[i]; if (p == 0xFFFFFFFF) id[i] = -1; else if (p & 0x80000000) id[i] = -2; else id[i] = S.TO[(int)p]*64+S.TM[(int)p]; }
}
export void edges(uniform int W, uniform int H, const uniform int id0[], const uniform int id1[], const uniform int id2[], const uniform int id3[], const uniform float T[], uniform float lim, uniform uint8 out[]) {
  foreach (y = 1 ... H-1, x = 1 ... W-1) {
    int i = y*W+x, a = id0[i]; bool e = id1[i] != a || id2[i] != a || id3[i] != a;
    for (uniform int k = 0; k < 8 && any(!e); k++) { static const uniform int dx[8] = {-1, 1, 0, 0, -1, 1, -1, 1}, dy[8] = {0, 0, -1, 1, -1, -1, 1, 1}; int j = i+dy[k]*W+dx[k]; e = e || id0[j] != a || id3[j] != a; }
    float t = T[i], l = lim*t; e = e || (a >= 0 && (abs(T[i-1]+T[i+1]-2*t) > l || abs(T[i-W]+T[i+W]-2*t) > l)); out[i] = e ? 1 : 0;
  }
}

// ---------------------------------------------------------------- materials
static inline float fresnel(float c, float n) { float g2 = n*n-1+c*c; if (g2 <= 0) return 1; float g = sqrt(g2), a = (g-c)/(g+c), b = (c*(g+c)-1)/(c*(g-c)+1); return .5f*a*a*(1+b*b); }
static inline float ggxD(float nh, float a2) { float k = nh*nh*(a2-1)+1; return a2/(PI*k*k); }
static inline float ggxV(float nv, float nl, float a2) { return .5f/(nl*sqrt(a2+(1-a2)*nv*nv)+nv*sqrt(a2+(1-a2)*nl*nl)); }
static inline float g1(float nv, float a2) { return 2*nv/(nv+sqrt(a2+(1-a2)*nv*nv)); }
static inline void frame(f3 n, f3 &t, f3 &b) { float s = n.z >= 0 ? 1.f : -1.f, a = -1/(s+n.z), c = n.x*n.y*a; f3 p = {1+s*n.x*n.x*a, s*c, -s*n.x}, q = {c, s+n.y*n.y*a, -n.y}; t = p; b = q; }
static inline f3 vndf(f3 V, float a, float r1, float r2) {   // visible normal, in the frame of N
  f3 h = {a*V.x, a*V.y, V.z}; h = norm(h); float l = h.x*h.x+h.y*h.y, k = l > 1e-12f ? 1/sqrt(l) : 0; f3 t1 = {l > 1e-12f ? -h.y*k : 1, h.x*k, 0}, t2 = cross(h, t1); float r = sqrt(r1), f = 2*PI*r2, x = r*cos(f), y = r*sin(f), s = .5f*(1+h.z); y = (1-s)*sqrt(max(0.f, 1-x*x))+s*y;
  f3 n = t1*x+t2*y+h*sqrt(max(0.f, 1-x*x-y*y)); f3 m = {a*n.x, a*n.y, max(1e-6f, n.z)}; return norm(m);
}
export void lut(uniform Mat &M) {   // how much of the light the shine takes, by angle
  uniform float a = max(M.rough*M.rough, 1e-3f), a2 = a*a;
  for (uniform int k = 0; k < 33; k++) { uniform float c = max(k/32.f, .02f); f3 V = {sqrt(1-c*c), 0, c}; float sum = 0; uniform int N = 512; foreach (i = 0 ... N) { float r1 = (i+.5f)/N, r2 = frac(i*.61803399f); f3 h = vndf(V, a, r1, r2); float vh = dot(V, h); f3 l = h*(2*vh)-V; if (l.z > 0) sum += fresnel(vh, M.ior)*g1(l.z, a2)*1.f; } M.Es[k] = reduce_add(sum)/N; }
}
static inline float sheenR(float x, uniform float y) { uniform float s = y*(.0206607f+1.58491f*y)/(.0379424f+y*(1.32227f+y)), m = y*(-.193854f+y*(-1.14885f+y*(1.7932f-.95943f*y*y)))/(.046391f+y), o = y*(.000654023f+(-.0207818f+.119681f*y)*y)/(1.26264f+y*(-1.92021f+y)); float q = (x-m)/s; return exp(-.5f*q*q)/(s*2.50662827f)+o; }
static inline float sheenL(f3 L, f3 V, f3 N, float x, uniform float y) {   // value · cosine, already a distribution
  float ai = (2.58126f*x+.813703f*y)*y/(1+.310327f*x*x+2.60994f*x*y), bi = sqrt(max(0.f, 1-x))*(y-1)*y*y*y/(.0000254053f+1.71228f*x-1.71506f*x*y+1.34174f*y*y); f3 X = norm(V-N*x), Y = cross(N, X); float lx = dot(L, X), ly = dot(L, Y), lz = dot(L, N), a = ai*lx+bi*lz, b = ai*ly, q = a*a+b*b+lz*lz; float k = ai/q; return max(lz, 0.f)/PI*k*k;
}
// Blender's Perlin noise, so the locks of hair look the same
static inline unsigned int rot(unsigned int x, uniform int k) { return (x << k)|(x >> (32-k)); }
static inline unsigned int hash3(int x, int y, int z) { uniform unsigned int q = 0xdeadbeef+(3 << 2)+13; unsigned int a = q+(unsigned int)x, b = q+(unsigned int)y, c = q+(unsigned int)z; c ^= b; c -= rot(b, 14); a ^= c; a -= rot(c, 11); b ^= a; b -= rot(a, 25); c ^= b; c -= rot(b, 16); a ^= c; a -= rot(c, 4); b ^= a; b -= rot(a, 14); c ^= b; c -= rot(b, 24); return c; }
static inline float grad3(unsigned int h, float x, float y, float z) { h &= 15; float u = h < 8 ? x : y, vt = (h == 12 || h == 14) ? x : z, v = h < 4 ? y : vt; return ((h & 1) ? -u : u)+((h & 2) ? -v : v); }
static inline float perlin(f3 p) {
  float fx = floor(p.x), fy = floor(p.y), fz = floor(p.z); int X = (int)fx, Y = (int)fy, Z = (int)fz; float x = p.x-fx, y = p.y-fy, z = p.z-fz, u = x*x*x*(x*(x*6-15)+10), v = y*y*y*(y*(y*6-15)+10), w = z*z*z*(z*(z*6-15)+10); float r = 0;
  for (uniform int i = 0; i < 2; i++) for (uniform int j = 0; j < 2; j++) for (uniform int k = 0; k < 2; k++) r += (i ? u : 1-u)*(j ? v : 1-v)*(k ? w : 1-w)*grad3(hash3(X+i, Y+j, Z+k), x-i, y-j, z-k);
  return r*.982f;
}
static inline float fbm(f3 p) { float s = 0; uniform float a = 1, m = 0, f = 1; for (uniform int i = 0; i < 4; i++) { f3 q = p*f; s += perlin(q)*a; m += a; a *= .5f; f *= 2; } return .5f*s/m+.5f; }

// ---------------------------------------------------------------- light at a point
struct Hit { f3 P, Ng, N, Ns; f3 O; int obj, mat; f3 base; };
static inline Hit at(const uniform Scene &S, int tri, float u, float v, f3 D) {
  Hit h; float w = 1-u-v; int a = S.T[tri*3]*3, b = S.T[tri*3+1]*3, c = S.T[tri*3+2]*3; f3 p0 = g3(S.V, a), p1 = g3(S.V, b), p2 = g3(S.V, c), n0 = g3(S.TN, tri*9), n1 = g3(S.TN, tri*9+3), n2 = g3(S.TN, tri*9+6); h.P = p0*w+p1*u+p2*v; h.Ng = norm(cross(p1-p0, p2-p0)); h.N = norm(n0*w+n1*u+n2*v);
  if (dot(h.Ng, h.N) < 0) h.Ng = -h.Ng; if (dot(h.Ng, D) > 0) { h.Ng = -h.Ng; h.N = -h.N; n0 = -n0; n1 = -n1; n2 = -n2; }
  f3 q0 = n0*max(0.f, -dot(h.P-p0, n0)), q1 = n1*max(0.f, -dot(h.P-p1, n1)), q2 = n2*max(0.f, -dot(h.P-p2, n2)); h.O = h.P+q0*w+q1*u+q2*v+h.Ng*(2e-4f*(1+.05f*max(abs(h.P.x), max(abs(h.P.y), abs(h.P.z)))));   // the smooth surface, not the flat triangle: no steps in the shadows
  h.obj = S.TO[tri]; h.mat = S.TM[tri]; int c0 = S.objs[h.obj].col0; if (S.mats[h.mat].vcol && c0 >= 0) { int k = (tri-c0)*9; h.base = g3(S.TC, k)*w+g3(S.TC, k+3)*u+g3(S.TC, k+6)*v; } else h.base = g3(&S.mats[0].col[0], h.mat*(uniform int)(sizeof(uniform Mat)/4)); h.Ns = h.N; return h;
}
static inline float rnd(const uniform Scene &S, int px, int py, int s, uniform int d) {   // blue noise in the picture, a good sequence from sample to sample
  static const uniform float G[2] = {.7548776662f, .5698402910f}; uniform int ox = (d*47+((d*d*7)&127))&127; uniform int oy = (d*83+((d*d*3)&127))&127; return frac(S.bn[((py+oy)&127)*128+((px+ox)&127)]+frac(s*G[d&1]));
}
static inline f3 cosdir(f3 N, float r1, float r2) { f3 t, b; frame(N, t, b); float r = sqrt(r1), f = 2*PI*r2; return norm(t*(r*cos(f))+b*(r*sin(f))+N*sqrt(max(0.f, 1-r1))); }
static inline f3 one(const uniform Scene &S, Hit h, float r0, float r1, float r2) {   // light of the lamps at a second point: one of them, chosen by how much it gives
  float c[8], sum = 0; for (uniform int l = 0; l < S.nlights; l++) { const uniform Light &L = S.lights[l]; f3 d = u3(L.c)-h.O; float q = dot(d, d), i = 1/sqrt(q); f3 w = d*i; c[l] = (S.objs[h.obj].skip >> l & 1) ? 0 : max(0.f, dot(h.N, w)+.05f)*max(0.f, -dot(w, u3(L.n)))/q*L.area*(L.L[0]+L.L[1]+L.L[2]); sum += c[l]; }
  f3 z = {0, 0, 0}; if (sum <= 0) return z; float k = r0*sum; int pick = 0; float pc = 0; bool done = false; for (uniform int l = 0; l < S.nlights; l++) { if (!done && c[l] > 0) { pick = l; pc = c[l]; if (k < c[l]) done = true; k -= c[l]; } }
  const uniform float * uniform B = &S.lights[0].c[0]; int o = pick*(uniform int)(sizeof(uniform Light)/4); f3 C = g3(B, o), U = g3(B, o+3), V = g3(B, o+6), n = g3(B, o+9), E = g3(B, o+12); float hu = B[o+15], hv = B[o+16], ar = B[o+17];
  f3 p = C+U*((2*r1-1)*hu)+V*((2*r2-1)*hv), d = p-h.O; float q = dot(d, d), dist = sqrt(q); f3 w = d*(1/dist); float cs = dot(h.N, w), cl = -dot(w, n); if (cs <= 0 || cl <= 0) return z; if (blocked(S, h.O, w, dist*.999f, false)) return z; return E*(cs*cl*ar/(q*PI)*sum/pc);
}
static inline f3 around(const uniform Scene &S, f3 O, f3 D, int px, int py, int s) {   // what comes from direction D: the world or another surface, lit
  f3 sum = {0, 0, 0}, thr = {1, 1, 1}; bool on = true;
  for (uniform int b = 0; b < S.bounces; b++) {
    if (!any(on)) break;
    if (on) {
      RTCRayHit r; ray(r, O, D, 0, 1e9f, 1); uniform RTCIntersectArguments a; rtcInitIntersectArguments(&a); a.flags = RTC_RAY_QUERY_FLAG_INCOHERENT; rtcIntersectV(S.scene, &r, &a);
      if (r.hit.geomID == RTC_INVALID_GEOMETRY_ID) { sum += thr*u3(S.world); on = false; }
      else {
        Hit h = at(S, (int)r.hit.primID, r.hit.u, r.hit.v, D); const uniform Mat * uniform M = S.mats; int m = h.mat; float e = M[m].emit; sum += thr*h.base*e;
        if (M[m].flat) on = false;
        else {
          uniform int d = 24+b*8; float E = M[m].Es[20]+M[m].coat*.06f+M[m].sheen*.1f; f3 al = h.base*(1-E)+E; thr *= al; sum += thr*one(S, h, rnd(S, px, py, s, d), rnd(S, px, py, s, d+1), rnd(S, px, py, s, d+2)); D = cosdir(h.N, rnd(S, px, py, s, d+3), rnd(S, px, py, s, d+4)); if (dot(D, h.Ng) < 0) D = D-h.Ng*(2*dot(D, h.Ng)); O = h.O;
        }
      }
    }
  }
  if (on) if (!blocked(S, O, D, 1e9f, false)) sum += thr*u3(S.world);
  return sum;
}
inline float across(float z, uniform float h, float w) { return max(0.f, min(h, z+.5f*w)-max(-h, z-.5f*w))/w; }   // how much of a lamp (from -h to h) a mirror sees that blurs it over the width w
export void shade(const uniform Scene &S, uniform int n, const uniform int pix[], const uniform int smp[], const uniform unsigned int prim[], const uniform float U[], const uniform float V[], uniform float out[], uniform int stride) {
  foreach (i = 0 ... n) {
    int tri = (int)prim[i], px = pix[i]%S.W, py = pix[i]/S.W, s = smp[i]; f3 D0 = {0, 0, 1};
    int a = S.T[tri*3]*3; f3 D = norm(g3(S.V, a)-u3(S.cam)); Hit h = at(S, tri, U[i], V[i], D); D = norm(h.P-u3(S.cam)); f3 vw = -D; const uniform Mat * uniform M = S.mats; int m = h.mat; f3 col = {0, 0, 0}; f3 E3 = {0, 0, 0}; f3 alb; f3 Nc = h.N;
    if (M[m].bump > 0) {
      f3 t, b; frame(h.N, t, b); float e = S.foot*dot(h.P-u3(S.cam), u3(S.cz))/sqrt(dot(u3(S.cz), u3(S.cz))); const uniform float * uniform I = &S.objs[0].inv[0]; int k = h.obj*(uniform int)(sizeof(uniform Obj)/4); f3 r0 = g3(I, k), r1 = g3(I, k+4), r2 = g3(I, k+8); f3 sc = {M[m].bsc[0], M[m].bsc[1], M[m].bsc[2]};
      f3 q = {(dot(r0, h.P)+I[k+3])*sc.x, (dot(r1, h.P)+I[k+7])*sc.y, (dot(r2, h.P)+I[k+11])*sc.z}, qt = {dot(r0, t)*sc.x*e, dot(r1, t)*sc.y*e, dot(r2, t)*sc.z*e}, qb = {dot(r0, b)*sc.x*e, dot(r1, b)*sc.y*e, dot(r2, b)*sc.z*e};
      float f0 = fbm(q), ft = (fbm(q+qt)-f0)/e, fb = (fbm(q+qb)-f0)/e; f3 nb = norm(h.N-(t*ft+b*fb)*.05f); float st = M[m].bump; h.N = norm(nb*st+h.N*(1-st)); if (dot(h.N, vw) < .02f) h.N = norm(h.N+vw*(.02f-dot(h.N, vw)));
    }
    float nv = clamp(dot(h.N, vw), .02f, 1.f), nvc = clamp(dot(Nc, vw), .02f, 1.f), wt = 1, sh = M[m].sheen, Rs = 0;
    if (sh > 0) { Rs = sh*sheenR(nv, .5f); wt = 1-Rs; }
    float cw = M[m].coat, Fc = cw > 0 ? fresnel(nvc, 1.5f)*cw*wt : 0; wt -= Fc; col += h.base*(M[m].emit*wt);
    float q = nv*32; int k = (int)min(q, 31.f); float E = M[m].Es[k]+(M[m].Es[k+1]-M[m].Es[k])*(q-k), ws = wt, wd = wt*(1-E); f3 dif = h.base*wd; alb = dif+(ws*E+Fc+Rs); float al = max(M[m].rough*M[m].rough, 2e-3f), a2 = al*al, ior = M[m].ior; unsigned int skip = S.objs[h.obj].skip;
    f3 t, b; frame(h.N, t, b); f3 vl = {dot(vw, t), dot(vw, b), max(.02f, dot(vw, h.N))}; f3 hh = vndf(vl, al, rnd(S, px, py, s, 0), rnd(S, px, py, s, 1)); f3 H = t*hh.x+b*hh.y+h.N*hh.z; float vh = max(1e-4f, dot(vw, H)); f3 R = H*(2*vh)-vw; float nlr = dot(R, h.N); f3 Rc = Nc*(2*dot(vw, Nc))-vw;
    float Fr = fresnel(vh, ior), wr = nlr > 0 ? Fr*g1(nlr, a2)*ws : 0, pb = ggxD(hh.z, a2)/(2*(nv+sqrt(a2+(1-a2)*nv*nv)));
    for (uniform int l = 0; l < S.nlights; l++) {
      const uniform Light &L = S.lights[l]; if ((skip >> l & 1) == 0) {
        f3 E0 = u3(L.L), ln = u3(L.n), p = u3(L.c)+u3(L.u)*((2*rnd(S, px, py, s, 4+2*l)-1)*L.hu)+u3(L.v)*((2*rnd(S, px, py, s, 5+2*l)-1)*L.hv), d = p-h.O; float q2 = dot(d, d), di = sqrt(q2); f3 w = d*(1/di); float cs = dot(h.N, w), cl = -dot(w, ln); f3 c = {0, 0, 0};
        if (cs > 0 && cl > 0) {
          f3 hv = norm(w+vw); float nh = sat(dot(h.N, hv)), pl = q2/(cl*L.area), p2 = ggxD(nh, a2)/(2*(nv+sqrt(a2+(1-a2)*nv*nv))), mw = pl*pl/(pl*pl+p2*p2); f3 cd = {cs/PI, cs/PI, cs/PI}; float sp = ggxD(nh, a2)*ggxV(nv, cs, a2)*fresnel(sat(dot(vw, hv)), ior)*cs*ws*mw; c = c+sp; if (sh > 0) c = c+Rs*sheenL(w, vw, h.N, nv, .5f); c *= E0*(1/pl); cd *= E0*(1/pl);
          if (max(mx(c), mx(cd*dif)) > 3e-4f && dot(w, h.Ng) > -.2f) if (!blocked(S, h.O, w, di*.999f, true)) { col += c; E3 += cd; }
        }
        // the lamp mirrored in the shine and in the coat
        for (uniform int g = 0; g < 2; g++) { f3 r = g ? Rc : R; float ww = g ? Fc : wr; float dn = dot(r, ln); if (ww > 0 && dn < -1e-3f && dot(r, h.Ng) > 0) { f3 o = u3(L.c)-h.O; float tt = dot(o, ln)/dn; if (tt > 0) { f3 z = r*tt-o; float bl = g ? max(1e-3f, 3*M[m].coatr*M[m].coatr*tt) : 1e-3f, mw = across(dot(z, u3(L.u)), L.hu, bl)*across(dot(z, u3(L.v)), L.hv, bl); if (mw > 1e-3f) { if (!g) { float pl = tt*tt/(-dn*L.area); mw *= pb*pb/(pb*pb+pl*pl); } if (!blocked(S, h.O, r, tt*.999f, true)) col += E0*(ww*mw); } } } }
      }
    }
    // one ray for everything that is not a lamp: the world and the light other things give back
    float ld = max(lum(dif)+Rs, 1e-4f), l1 = nlr > 0 && dot(R, h.Ng) > 0 ? wr*1.5f : 0, l2 = dot(Rc, h.Ng) > 0 ? Fc*1.5f : 0, tot = ld+l1+l2, x = rnd(S, px, py, s, 20)*tot; f3 dir; f3 thr; float dd = 0;
    if (x < ld) { dir = cosdir(h.N, rnd(S, px, py, s, 2), rnd(S, px, py, s, 3)); f3 z0 = {0, 0, 0}; thr = z0; if (sh > 0) thr = thr+Rs*sheenL(dir, vw, h.N, nv, .5f)*PI/max(.02f, dot(dir, h.N)); thr *= tot/ld; dd = tot/ld; if (dot(dir, h.Ng) < 0) dir = dir-h.Ng*(2*dot(dir, h.Ng)); }
    else if (x < ld+l1) { dir = R; float z = wr*tot/l1; f3 zz = {z, z, z}; thr = zz; } else { dir = Rc; float z = Fc*tot/max(l2, 1e-6f); f3 zz = {z, z, z}; thr = zz; }
    f3 inc = around(S, h.O, dir, px, py, s); float cap = 10.f/max(10.f, mx(inc*thr)); col += inc*thr*cap; E3 += inc*dd;
    out[i] = col.x; out[i+stride] = col.y; out[i+2*stride] = col.z; out[i+3*stride] = alb.x; out[i+4*stride] = alb.y; out[i+5*stride] = alb.z; out[i+6*stride] = h.N.x; out[i+7*stride] = h.N.y; out[i+8*stride] = h.N.z; out[i+9*stride] = E3.x; out[i+10*stride] = E3.y; out[i+11*stride] = E3.z; out[i+12*stride] = dif.x; out[i+13*stride] = dif.y; out[i+14*stride] = dif.z;
  }
}
export void develop(uniform int n, const uniform float col[], const uniform float bn[], uniform int W, uniform uint8 out[]) {   // linear light → the 8-bit picture
  foreach (i = 0 ... n) { float c = sat(col[i]); c = c <= .0031308f ? c*12.92f : 1.055f*pow(c, 1/2.4f)-.055f; int p = i/3, x = p%W, y = p/W; float d = bn[(y&127)*128+((x+(i%3)*37)&127)]-.5f; out[i] = (uint8)clamp(c*255+.5f+d*.9f, 0.f, 255.f); }
}

struct Past { float cam[3], cx[3], cy[3], cz[3]; float foot; const float * uniform VP; const int * uniform gid; int keep; const float * uniform BX; int nb; };
// What each pixel remembers: the light (RH) that the same point of the same thing had one picture ago, how many pictures it has been seen (RN; 0 = nothing) and how much of the new
// light to take (RF). Near a thing that has just appeared or gone (BX: boxes) it remembers nothing: another mouth, other eyes, a blink. want: 0 = the pixels with one thing, 1 = the edges
export void recall(const uniform Scene &S, const uniform Past &Q, uniform int n0, uniform int n1, const uniform unsigned int prim[], const uniform float U[], const uniform float V[], const uniform uint8 sub[], const uniform uint8 ed[], uniform int want, const uniform float HE[], const uniform float HT[], const uniform int HG[], const uniform float HN[], uniform float OT[], uniform int OG[], uniform float RH[], uniform float RN[], uniform float RF[]) {
  uniform int W = S.W; uniform int H = S.H;
  foreach (i = n0 ... n1) if (ed[i] == want) {
    unsigned int p = prim[i]; float n = 0; float f = 1; f3 h = {0, 0, 0};
    if (p & 0x80000000) { OG[i] = -1; OT[i] = 0; }
    else {
      int tri = (int)p; float u = U[i]; float v = V[i]; float w = 1-u-v; int a = S.T[tri*3]*3; int b = S.T[tri*3+1]*3; int c = S.T[tri*3+2]*3; f3 p0 = g3(S.V, a); f3 p1 = g3(S.V, b); f3 p2 = g3(S.V, c); f3 P = p0*w+p1*u+p2*v; f3 q0 = g3(Q.VP, a); f3 q1 = g3(Q.VP, b); f3 q2 = g3(Q.VP, c); f3 R = q0*w+q1*u+q2*v; f3 d0 = P-u3(S.cam);
      int gid = Q.gid[S.TO[tri]]; OG[i] = gid; OT[i] = sqrt(dot(d0, d0)); bool out = false;
      for (uniform int k = 0; k < Q.nb; k++) { const uniform float * uniform B = Q.BX+k*6; out = out || (P.x > B[0] && P.y > B[1] && P.z > B[2] && P.x < B[3] && P.y < B[4] && P.z < B[5]); }
      f3 d = R-u3(Q.cam); float z = dot(d, u3(Q.cz)); float k = 1/(z*Q.foot*Q.foot); int sb = sub[i]; float x = dot(d, u3(Q.cx))*k+.5f*W-S.sx[sb]; float y = .5f*H-dot(d, u3(Q.cy))*k-S.sy[sb]; float t = sqrt(dot(d, d));   // the same point of the thing, one picture ago
      if (Q.keep > 0 && !out && z > 0.01f && x > -1 && y > -1 && x < W && y < H) {
        float fx = floor(x); float fy = floor(y); float ax = x-fx; float ay = y-fy; float sw = 0; float sn = 0;
        for (uniform int j = 0; j < 4; j++) { int xx = (int)fx+(j&1); int yy = (int)fy+(j>>1); float ww = ((j&1) ? ax : 1-ax)*((j>>1) ? ay : 1-ay); if (xx >= 0 && yy >= 0 && xx < W && yy < H && ww > 1e-3f) { int m = yy*W+xx; if (HG[m] == gid && abs(HT[m]-t) < .006f*t) { h += g3(HE, m*3)*ww; sw += ww; sn += HN[m]*ww; } } }
        if (sw > .05f) { h *= 1/sw; n = sn/sw; }
      }
      if (n > 0) { f3 g0 = norm(cross(p1-p0, p2-p0)); f3 g1 = norm(cross(q1-q0, q2-q0)); f3 dg = g0-g1; float turn = sqrt(dot(dg, dg)); f = max(1/(1+n), max(1.f/Q.keep, min(.6f, turn*3.5f))); }
    }
    RH[i*3] = h.x; RH[i*3+1] = h.y; RH[i*3+2] = h.z; RN[i] = n; RF[i] = f;
  }
}
// A shadow that moves: round every pixel (9 x 9), the new light against the remembered one. More difference than their noise explains = the memory is old there, and less of it is used
export void react(uniform int W, uniform int H, uniform int r, const uniform float E[], const uniform float RH[], const uniform float RN[], uniform float RF[], uniform float SD[], uniform float t4[], uniform float s4[]) {
  uniform int n = W*H;
  foreach (i = 0 ... n) { float d = 0; float y = 0; float o = 0; if (RN[i] > 0) { y = lum(g3(RH, i*3)); d = lum(g3(E, i*3))-y; o = 1; } t4[i] = d; t4[n+i] = d*d; t4[2*n+i] = y; t4[3*n+i] = o; }
  foreach (y = 0 ... H, x = 0 ... W) { int i = y*W+x; for (uniform int c = 0; c < 4; c++) { float s = 0; for (uniform int k = -r; k <= r; k++) { int q = clamp(x+k, 0, W-1); s += t4[c*n+y*W+q]; } s4[c*n+i] = s; } }
  foreach (y = 0 ... H, x = 0 ... W) {
    int i = y*W+x; SD[i] = -1;
    if (RN[i] > 0) {
      float a[4]; for (uniform int c = 0; c < 4; c++) { float s = 0; for (uniform int k = -r; k <= r; k++) { int q = clamp(y+k, 0, H-1); s += s4[c*n+q*W+x]; } a[c] = s; }
      float o = max(a[3], 1.f); float m = a[0]/o; float v = max(0.f, a[1]/o-m*m); float y0 = a[2]/o; SD[i] = sqrt(v); float se = sqrt(v/o); float e = (abs(m)-1.6f*se-.025f*y0)/(.12f*y0+1e-3f); if (e > 0) RF[i] = max(RF[i], min(.5f, e*.5f));
    }
  }
}
// a bright dot alone is an accident of the dice, not light: nothing shines more than the brightest of the 24 around it
export void despeck(uniform int W, uniform int H, uniform float E[], uniform float t[]) {
  uniform int n = W*H; foreach (i = 0 ... n) t[i] = lum(g3(E, i*3));
  foreach (y = 0 ... H, x = 0 ... W) {
    int i = y*W+x; float m = 0; float l = t[i];
    for (uniform int j = -2; j <= 2; j++) for (uniform int k = -2; k <= 2; k++) if (j != 0 || k != 0) { int yy = clamp(y+j, 0, H-1); int xx = clamp(x+k, 0, W-1); m = max(m, t[yy*W+xx]); }
    if (l > m) { float s = (m+1e-6f)/l; E[i*3] *= s; E[i*3+1] *= s; E[i*3+2] *= s; }
  }
}
// The remembered light, smoothed over the same thing (same number, same way of facing), and only as much as its own noise (V: how much it still trembles, squared); a shadow stands out from the noise and stays.
// Without it, the cleaner takes the grain that the memory carries along for scratches. One pass per step: 1, 2, 4, 8 pixels. (The quick exp() gives rubbish under -87: hence the -20)
export void soften(uniform int W, uniform int H, uniform int st, const uniform int G[], const uniform float T[], const uniform float N[], const uniform float E[], const uniform float V[], uniform float O[], uniform float OV[]) {
  static const uniform float K[3] = {.375f, .25f, .0625f};
  foreach (y = 0 ... H, x = 0 ... W) {
    int i = y*W+x; f3 e = g3(E, i*3); float v = V[i]; int g = G[i]; f3 s = e; float ov = v;
    if (g != -1 && v > 0) {
      f3 n = g3(N, i*3); float l = lum(e); float z = T[i]; float a = 1/(3.f*sqrt(v)+1e-4f); float w = K[0]*K[0]; s = e*w; float sv = v*w*w;
      for (uniform int j = -2; j <= 2; j++) for (uniform int k = -2; k <= 2; k++) if (j != 0 || k != 0) {
        int xx = x+k*st; int yy = y+j*st;
        if (xx >= 0 && yy >= 0 && xx < W && yy < H) {
          int m = yy*W+xx;
          if (G[m] == g && abs(T[m]-z) < .03f*z) { f3 q = g3(E, m*3); float c = 1-dot(n, g3(N, m*3)); uniform float kk = K[abs(j)]*K[abs(k)]; float ww = kk*exp(max(-20.f, -abs(lum(q)-l)*a-max(c, 0.f)*40)); s += q*ww; w += ww; sv += V[m]*ww*ww; }
        }
      }
      s *= 1/w; ov = max(sv/(w*w), v*.3f);
    }
    O[i*3] = s.x; O[i*3+1] = s.y; O[i*3+2] = s.z; OV[i] = ov;
  }
}
export void blend(uniform int n0, uniform int n1, uniform int keep, const uniform int OG[], uniform float E[], const uniform float RH[], const uniform float RF[], uniform float ON[]) {
  foreach (i = n0 ... n1) { if (OG[i] == -1) ON[i] = 0; else { float f = RF[i]; f3 e = g3(RH, i*3)*(1-f)+g3(E, i*3)*f; E[i*3] = e.x; E[i*3+1] = e.y; E[i*3+2] = e.z; ON[i] = min(1/f, (float)keep); } }
}

// what is left of the trembling after the cleaning: the slow part of the difference with the last picture (same point of the same thing), at most two levels of 255, is taken away
export void lag(const uniform Scene &S, const uniform Past &Q, uniform int n0, uniform int n1, const uniform unsigned int prim[], const uniform float U[], const uniform float V[], const uniform uint8 sub[], const uniform uint8 ed[], const uniform float X[], const uniform float HX[], const uniform float HT[], const uniform int HG[], const uniform float HN[], uniform float DF[], uniform float MK[]) {
  uniform int W = S.W; uniform int H = S.H;
  foreach (i = n0 ... n1) {
    unsigned int p = prim[i]; f3 g = {0, 0, 0}; float ok = 0;
    if ((p & 0x80000000) == 0 && ed[i] == 0) {
      int tri = (int)p; float u = U[i]; float v = V[i]; float w = 1-u-v; int a = S.T[tri*3]*3; int b = S.T[tri*3+1]*3; int c = S.T[tri*3+2]*3; f3 R = g3(Q.VP, a)*w+g3(Q.VP, b)*u+g3(Q.VP, c)*v; int gid = Q.gid[S.TO[tri]];
      f3 d = R-u3(Q.cam); float z = dot(d, u3(Q.cz)); float k = 1/(z*Q.foot*Q.foot); int sb = sub[i]; float x = dot(d, u3(Q.cx))*k+.5f*W-S.sx[sb]; float y = .5f*H-dot(d, u3(Q.cy))*k-S.sy[sb]; float t = sqrt(dot(d, d));
      if (z > 0.01f && x > -1 && y > -1 && x < W && y < H) {
        float fx = floor(x); float fy = floor(y); float ax = x-fx; float ay = y-fy; float sw = 0; f3 h = {0, 0, 0};
        for (uniform int j = 0; j < 4; j++) { int xx = (int)fx+(j&1); int yy = (int)fy+(j>>1); float ww = ((j&1) ? ax : 1-ax)*((j>>1) ? ay : 1-ay); if (xx >= 0 && yy >= 0 && xx < W && yy < H && ww > 1e-3f) { int m = yy*W+xx; if (HG[m] == gid && abs(HT[m]-t) < .006f*t) { h += g3(HX, m*3)*ww; sw += ww; } } }
        if (sw > .98f) { h *= 1/sw; f3 cu = g3(X, i*3); g = h-cu; float f = 1-max(1/max(HN[i], 1.f), .08f); f3 l = cu*.02f+.002f; g.x = clamp(g.x, -l.x, l.x)*f; g.y = clamp(g.y, -l.y, l.y)*f; g.z = clamp(g.z, -l.z, l.z)*f; ok = 1; }
      }
    }
    DF[i*3] = g.x; DF[i*3+1] = g.y; DF[i*3+2] = g.z; MK[i] = ok;
  }
}
export void settle(uniform int W, uniform int H, uniform int r, uniform float DF[], uniform float MK[], uniform float D2[], uniform float M2[], uniform float X[]) {
  foreach (y = 0 ... H, x = 0 ... W) { int i = y*W+x; f3 s = {0, 0, 0}; float n = 0; if (MK[i] > 0) for (uniform int k = -r; k <= r; k++) { int q = x+k; if (q >= 0 && q < W) { int j = y*W+q; s += g3(DF, j*3); n += MK[j]; } } D2[i*3] = s.x; D2[i*3+1] = s.y; D2[i*3+2] = s.z; M2[i] = n; }
  foreach (y = 0 ... H, x = 0 ... W) { int i = y*W+x; if (MK[i] > 0) { f3 s = {0, 0, 0}; float n = 0; for (uniform int k = -r; k <= r; k++) { int q = y+k; if (q >= 0 && q < H) { int j = q*W+x; s += g3(D2, j*3); n += M2[j]; } } if (n > 0) { s *= 1/n; X[i*3] += s.x; X[i*3+1] += s.y; X[i*3+2] += s.z; } } }
}
