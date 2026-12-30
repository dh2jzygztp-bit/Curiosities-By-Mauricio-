// fast3d.cpp: builds the ray-tracing tree of one picture, decides how many samples each pixel needs, shades them (fast3d.ispc) and cleans the result.
#include <embree4/rtcore.h>
#include <dlfcn.h>
#include <chrono>
#include <cstring>
#include <cstdio>
#include <cstdlib>
#include <cmath>
#include <vector>
#include <algorithm>
#include "fast3d_ispc.h"
using ispc::Mat; using ispc::Light; using ispc::Obj; using ispc::Scene; using ispc::primary; using ispc::ids; using ispc::edges; using ispc::more; using ispc::shade; using ispc::develop; using ispc::lut; using ispc::Past; using ispc::recall; using ispc::react; using ispc::despeck; using ispc::soften; using ispc::blend; using ispc::lag; using ispc::settle;
typedef std::vector<float> F; typedef std::vector<int> I; typedef std::vector<unsigned> Un;
static double now() { return std::chrono::duration<double>(std::chrono::steady_clock::now().time_since_epoch()).count(); }
struct In {
  int W, H, L, bounces, seed, nv, nt, nvi, nti, nm, nl, no, quality, denoise;
  const float *V; const int *T; const float *TN, *TC; const int *TO, *TM; const float *VI; const int *TI; const Mat *mats; const Light *lights; const Obj *objs; const float *bn;
  float cam[3], cx[3], cy[3], cz[3], world[3], ink[3], foot; int frame, keep; const float *VP; const int *gid; const float *BX; int nb, react;   // VP: where every vertex was one picture ago · gid: a number that stays with each object · BX: boxes round the things that have just appeared or gone
};
static RTCDevice DEV = nullptr; static void *OD = nullptr, *OL = nullptr;
extern "C" int fr_open(const char *oidn) {
  if (!DEV) DEV = rtcNewDevice("threads=1,user_threads=1,set_affinity=0"); if (!DEV) return 1;
  if (oidn && *oidn && !OD) {
    OL = dlopen(oidn, RTLD_NOW|RTLD_LOCAL); if (!OL) { fprintf(stderr, "%s\n", dlerror()); return 2; }
    auto nd = (void *(*)(int))dlsym(OL, "oidnNewDevice"); auto si = (void (*)(void *, const char *, int))dlsym(OL, "oidnSetDeviceInt"); auto cm = (void (*)(void *))dlsym(OL, "oidnCommitDevice"); const char *t = getenv("FAST_THREADS"); OD = nd(1); si(OD, "numThreads", t ? atoi(t) : 1); auto sb = (void (*)(void *, const char *, bool))dlsym(OL, "oidnSetDeviceBool"); sb(OD, "setAffinity", false); cm(OD);
  }
  return 0;
}
extern "C" int fr_sizes(int k) { return k == 0 ? sizeof(In) : k == 1 ? sizeof(Mat) : k == 2 ? sizeof(Light) : sizeof(Obj); }
extern "C" void fr_lut(Mat *m) { lut(*m); }
static const char *clean(int W, int H, float *c, float *a, float *n, float *o, int q) {
  #define S(x) dlsym(OL, x)
  static void *f = nullptr; static int fw = 0, fh = 0, fq = -1; static float *kc = nullptr; auto si = (void (*)(void *, const char *, void *, int, size_t, size_t, size_t, size_t, size_t))S("oidnSetSharedFilterImage"); auto ex = (void (*)(void *))S("oidnExecuteFilter"), cm = (void (*)(void *))S("oidnCommitFilter");
  if (!f || fw != W || fh != H || kc != c || fq != q) { f = ((void *(*)(void *, const char *))S("oidnNewFilter"))(OD, "RT"); si(f, "color", c, 3, W, H, 0, 0, 0); si(f, "albedo", a, 3, W, H, 0, 0, 0); si(f, "normal", n, 3, W, H, 0, 0, 0); si(f, "output", o, 3, W, H, 0, 0, 0); auto b = (void (*)(void *, const char *, bool))S("oidnSetFilterBool"); b(f, "hdr", true); b(f, "cleanAux", true); ((void (*)(void *, const char *, int))S("oidnSetFilterInt"))(f, "quality", q); cm(f); fw = W; fh = H; kc = c; fq = q; }
  ex(f); const char *m = nullptr; ((int (*)(void *, const char **))S("oidnGetDeviceError"))(OD, &m); return m;
}
static F C, A, N, D; static F HX, DF, MK, D2, M2, SD, V1, V2, E1, E2; static F E, K, HE, HT, HN, OT, ON, RH, RN, RF, T4, S4; static I HG, OG; static Un dp; static F du, dv; static std::vector<unsigned char> ds; static Past PAST; static bool HAVE = false; static F u[4], v[4], T0; static Un P[4]; static I ID[4]; static std::vector<unsigned char> ED;
extern "C" float *fr_buf(int k) { return k == 0 ? C.data() : k == 1 ? A.data() : k == 2 ? N.data() : k == 3 ? D.data() : k == 4 ? RN.data() : RF.data(); }
extern "C" int fr_render(const In *in, unsigned char *out, double *tm) {
  double t0 = now(); int W = in->W, H = in->H, n = W*H; RTCScene sc = rtcNewScene(DEV); rtcSetSceneBuildQuality(sc, in->quality ? RTC_BUILD_QUALITY_MEDIUM : RTC_BUILD_QUALITY_LOW); rtcSetSceneFlags(sc, RTC_SCENE_FLAG_ROBUST);
  for (int k = 0; k < 2; k++) {
    int nv = k ? in->nvi : in->nv, nt = k ? in->nti : in->nt; if (!nt) continue; RTCGeometry g = rtcNewGeometry(DEV, RTC_GEOMETRY_TYPE_TRIANGLE); rtcSetSharedGeometryBuffer(g, RTC_BUFFER_TYPE_VERTEX, 0, RTC_FORMAT_FLOAT3, k ? in->VI : in->V, 0, 12, nv); rtcSetSharedGeometryBuffer(g, RTC_BUFFER_TYPE_INDEX, 0, RTC_FORMAT_UINT3, k ? in->TI : in->T, 0, 12, nt);
    rtcSetGeometryMask(g, k ? 2 : 1); rtcSetGeometryBuildQuality(g, in->quality ? RTC_BUILD_QUALITY_MEDIUM : RTC_BUILD_QUALITY_LOW); rtcCommitGeometry(g); rtcAttachGeometryByID(sc, g, k); rtcReleaseGeometry(g);
  }
  rtcCommitScene(sc); RTCError er = rtcGetDeviceError(DEV); if (er != RTC_ERROR_NONE) { fprintf(stderr, "ray tracer: error %d\n", (int)er); return 1; } double t1 = now();
  Scene S; memset(&S, 0, sizeof S); S.scene = (decltype(S.scene))sc; S.V = in->V; S.T = in->T; S.TN = in->TN; S.TC = in->TC; S.TO = in->TO; S.TM = in->TM; S.mats = in->mats; S.lights = in->lights; S.objs = in->objs; S.nlights = in->nl; S.W = W; S.H = H; S.bounces = in->bounces; S.foot = in->foot; S.seed = in->seed; S.bn = in->bn;
  for (int k = 0; k < 3; k++) { S.cam[k] = in->cam[k]; S.cx[k] = in->cx[k]; S.cy[k] = in->cy[k]; S.cz[k] = in->cz[k]; S.world[k] = in->world[k]; }
  for (int s = 0; s < 16; s++) { unsigned r = 0, q = 0; for (int b = 0; b < 4; b++) if (s >> b & 1) r |= 8 >> b; unsigned d = 8; for (unsigned i = s; i; i >>= 1, d ^= d >> 1) if (i & 1) q ^= d; float x = (r+.5f)/16, y = (q+.5f)/16; auto tent = [](float z) { return .85f*(z < .5f ? std::sqrt(2*z)-1 : 1-std::sqrt(2-2*z)); }; S.sx[s] = .5f+tent(x); S.sy[s] = .5f+tent(y); }
  if ((int)C.size() != 3*n+4) { C.resize(3*n+4); A.resize(3*n+4); N.resize(3*n+4); D.resize(3*n+4); E.resize(3*n+4); K.resize(3*n+4); HE.assign(3*n+4, 0.f); HX.assign(3*n+4, 0.f); SD.resize(n+4); V1.resize(n+4); V2.resize(n+4); E1.resize(3*n+4); E2.resize(3*n+4); DF.resize(3*n+4); D2.resize(3*n+4); MK.resize(n+4); M2.resize(n+4); for (F *q : {&HT, &HN, &OT, &ON, &du, &dv, &RN, &RF}) q->assign(n+4, 0.f); RH.assign(3*n+4, 0.f); T4.resize(4*n+4); S4.resize(4*n+4); HG.assign(n, -1); OG.assign(n, -1); dp.resize(n); ds.resize(n); HAVE = false; ED.resize(n); for (int s = 0; s < 4; s++) { u[s].resize(n); v[s].resize(n); P[s].resize(n); ID[s].resize(n); } T0.resize(n); }
  std::fill(C.begin(), C.end(), 0.f); std::fill(A.begin(), A.end(), 0.f); std::fill(N.begin(), N.end(), 0.f); std::fill(E.begin(), E.end(), 0.f); std::fill(K.begin(), K.end(), 0.f); std::fill(dp.begin(), dp.end(), 0xFFFFFFFFu); std::fill(ED.begin(), ED.end(), 1);
  static F Td; Td.resize(n); for (int s = 0; s < 4; s++) { primary(S, 0, H, s, P[s].data(), u[s].data(), v[s].data(), s ? Td.data() : T0.data()); ids(S, n, P[s].data(), ID[s].data()); }
  edges(W, H, ID[0].data(), ID[1].data(), ID[2].data(), ID[3].data(), T0.data(), in->foot*4, ED.data());
  const int d0 = S.seed & 3; for (int p = 0; p < n; p++) if (!ED[p]) { dp[p] = P[d0][p]; du[p] = u[d0][p]; dv[p] = v[d0][p]; ds[p] = d0; }
  Past Q = PAST; Q.VP = in->VP; Q.gid = in->gid; Q.BX = in->BX; Q.nb = in->nb; Q.keep = HAVE && in->frame > 0 ? in->keep : 0; recall(S, Q, 0, n, dp.data(), du.data(), dv.data(), ds.data(), ED.data(), 0, HE.data(), HT.data(), HG.data(), HN.data(), OT.data(), OG.data(), RH.data(), RN.data(), RF.data());   // first, what every pixel remembers: the new ones get more samples
  double t2 = now(), tshade = 0, tmore = 0;
  // the list of points to light, square by square so that neighbours go together
  const int B = 32, cap = 1 << 15; static I pix, smp, ep; static Un pr, mp; static F pu, pv, pw, pe, o9, mu, mv; pe.resize(cap+4096); pix.resize(cap+4096); smp.resize(cap+4096); pr.resize(cap+4096); pu.resize(cap+4096); pv.resize(cap+4096); pw.resize(cap+4096); o9.resize(15*(cap+4096)); int m = 0; long tot = 0, ne = 0; int L = in->L, LE = std::max(L, 4);
  auto flush = [&]() { double a = now(); shade(S, m, pix.data(), smp.data(), pr.data(), pu.data(), pv.data(), o9.data(), cap+4096); int st = cap+4096; for (int i = 0; i < m; i++) { float w = pw[i]; int p = pix[i]*3; float q = pe[i]; for (int k = 0; k < 3; k++) { float e = o9[i+(9+k)*st], d = o9[i+(12+k)*st]; C[p+k] += w*o9[i+k*st]; A[p+k] += w*o9[i+(3+k)*st]; N[p+k] += w*o9[i+(6+k)*st]; if (q > 0) { E[p+k] += q*e; K[p+k] += w*d; } else C[p+k] += w*d*e; } } tot += m; m = 0; tshade += now()-a; };
  auto plain = [&](int p, const float *c, float w) { for (int k = 0; k < 3; k++) { C[p*3+k] += w*c[k]; A[p*3+k] += w*std::min(1.f, c[k]); } };
  auto put = [&](int p, unsigned prim, float uu, float vv, float w, int s, float q) { if (prim == 0xFFFFFFFFu) plain(p, in->world, w); else if (prim & 0x80000000u) plain(p, in->ink, w); else { const Mat &M = in->mats[in->TM[prim]]; if (M.flat) plain(p, M.col, w); else { pix[m] = p; smp[m] = s+S.seed; pr[m] = prim; pu[m] = uu; pv[m] = vv; pw[m] = w; pe[m] = q; m++; } } };
  for (int ty = 0; ty < H; ty += B) for (int tx = 0; tx < W; tx += B) {
    ep.clear();
    for (int y = ty; y < std::min(H, ty+B); y++) for (int x = tx; x < std::min(W, tx+B); x++) { int p = y*W+x; if (ED[p]) ep.push_back(p); else { int l = in->keep <= 0 ? L : std::max(L, RN[p] < .5f ? 6 : RN[p] < 1.5f ? 3 : RN[p] < 2.5f ? 2 : 1); for (int s = 0; s < l; s++) { int k = (s+S.seed) & 3; put(p, P[k][p], u[k][p], v[k][p], 1.f/l, s, 1.f/l); } } }
    int q = ep.size(); ne += q;
    if (q) {
      double a = now(); mp.resize(q*16); mu.resize(q*16); mv.resize(q*16); for (int i = 0; i < q; i++) for (int s = 0; s < 4; s++) { mp[i*16+s] = P[s][ep[i]]; mu[i*16+s] = u[s][ep[i]]; mv[i*16+s] = v[s][ep[i]]; } more(S, q, ep.data(), 4, 16, mp.data(), mu.data(), mv.data()); tmore += now()-a;
      for (int i = 0; i < q; i++) {
        int key[16], cnt[16], g = 0, of[16]; for (int s = 0; s < 16; s++) { unsigned z = mp[i*16+s]; int k = z == 0xFFFFFFFFu ? -1 : z & 0x80000000u ? -2 : in->TO[z]*64+in->TM[z], j = 0; while (j < g && key[j] != k) j++; if (j == g) { key[g] = k; cnt[g++] = 0; } cnt[j]++; of[s] = j; }
        int sm = 0, top = -1; for (int j = 0; j < g; j++) if (key[j] >= 0 && !in->mats[key[j]%64].flat && (top < 0 || cnt[j] > cnt[top])) top = j;   // the lit thing that fills most of the pixel is the one that is remembered
        for (int j = 0; j < g; j++) { bool lit = key[j] >= 0 && !in->mats[key[j]%64].flat; int c = lit ? std::max(1, (LE*cnt[j]+15)/16) : 1; float w = cnt[j]/16.f/c; for (int e = 0; e < c; e++) { int want = (2*e+1)*cnt[j]/(2*c), seen = 0; for (int s = 0; s < 16; s++) if (of[s] == j && seen++ == want) { if (j == top && !e) { dp[ep[i]] = mp[i*16+s]; du[ep[i]] = mu[i*16+s]; dv[ep[i]] = mv[i*16+s]; ds[ep[i]] = s; } put(ep[i], mp[i*16+s], mu[i*16+s], mv[i*16+s], w, sm++, j == top ? 1.f/c : 0.f); break; } } }
      }
    }
    if (m >= cap-B*B*std::max(LE, 6)*2) flush();
  }
  if (m) flush();
  static const bool plainE = getenv("FAST_NOSOFT") != nullptr; if (!plainE) { despeck(W, H, E.data(), MK.data()); despeck(W, H, C.data(), MK.data()); }
  recall(S, Q, 0, n, dp.data(), du.data(), dv.data(), ds.data(), ED.data(), 1, HE.data(), HT.data(), HG.data(), HN.data(), OT.data(), OG.data(), RH.data(), RN.data(), RF.data()); std::fill(SD.begin(), SD.end(), -1.f); if (Q.keep > 0 && in->react) react(W, H, 4, E.data(), RH.data(), RN.data(), RF.data(), SD.data(), T4.data(), S4.data()); blend(0, n, std::max(1, in->keep), OG.data(), E.data(), RH.data(), RF.data(), ON.data());
  if (plainE) for (int i = 0; i < 3*n; i++) C[i] += K[i]*E[i];
  else {
    for (int i = 0; i < n; i++) { float l = .2126f*E[i*3]+.7152f*E[i*3+1]+.0722f*E[i*3+2], s = SD[i] >= 0 ? SD[i] : .6f*l; V1[i] = OG[i] == -1 ? 0 : s*s/std::max(1.f, SD[i] >= 0 ? ON[i] : 4.f); }
    soften(W, H, 1, OG.data(), OT.data(), N.data(), E.data(), V1.data(), E1.data(), V2.data()); soften(W, H, 2, OG.data(), OT.data(), N.data(), E1.data(), V2.data(), E2.data(), V1.data()); soften(W, H, 4, OG.data(), OT.data(), N.data(), E2.data(), V1.data(), E1.data(), V2.data()); soften(W, H, 8, OG.data(), OT.data(), N.data(), E1.data(), V2.data(), E2.data(), V1.data());
    int bad = 0; for (int i = 0; i < 3*n; i++) { float x = C[i]+K[i]*E2[i]; if (!(x-x == 0)) { bad++; x = 0; } C[i] = x; } if (bad) fprintf(stderr, "WARNING: %d numbers that are not numbers in picture %d\n", bad, in->frame);
  }
  std::swap(HE, E); std::swap(HT, OT); std::swap(HG, OG); std::swap(HN, ON); Past Q0 = PAST; Q0.VP = in->VP; Q0.gid = in->gid; Q0.keep = in->keep; bool had = HAVE && in->frame > 0 && in->keep > 0; for (int k = 0; k < 3; k++) { PAST.cam[k] = in->cam[k]; PAST.cx[k] = in->cx[k]; PAST.cy[k] = in->cy[k]; PAST.cz[k] = in->cz[k]; } PAST.foot = in->foot; HAVE = true; double t3 = now(); rtcReleaseScene(sc); const char *msg = nullptr; float *res = C.data(); if (in->denoise >= 0 && OD) { msg = clean(W, H, C.data(), A.data(), N.data(), D.data(), in->denoise); if (msg) fprintf(stderr, "denoiser: %s\n", msg); res = D.data(); }
  if (had) { lag(S, Q0, 0, n, dp.data(), du.data(), dv.data(), ds.data(), ED.data(), res, HX.data(), OT.data(), OG.data(), HN.data(), DF.data(), MK.data()); settle(W, H, 4, DF.data(), MK.data(), D2.data(), M2.data(), res); }
  memcpy(HX.data(), res, 12*(size_t)n);
  double t4 = now(); develop(3*n, res, in->bn, W, out); double t5 = now(); double q[] = {t1-t0, t2-t1, tmore, tshade, t3-t2-tmore-tshade, t4-t3, t5-t4, (double)tot, (double)ne}; memcpy(tm, q, sizeof q); return 0;
}
