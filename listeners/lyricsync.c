// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// lyricsync: finds when each word of a song's lyrics is sung.
//   1. isolates the vocals    (Spleeter 2stems vocal network, Deezer, MIT licence)
//   2. hears the sung sounds  (LyricsAlignment-Multilingual, Jiawen Huang et al., MIT licence)
//   3. lines the lyrics up with what it heard
// Everything runs on this computer. Usage: lyricsync <model file> <job file>
#include <math.h>
#include <pthread.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <unistd.h>

// the few things that are different on Windows
#ifdef _WIN32
#include <fcntl.h>
#include <io.h>
#define WIN32_LEAN_AND_MEAN
#include <windows.h>
#undef near
#undef far
#undef small
static long cpus(void) { SYSTEM_INFO i; GetSystemInfo(&i); return (long)i.dwNumberOfProcessors; }
static long nextLine(char **l, size_t *cap, FILE *f) {
    size_t n = 0;
    for (int c; (c = fgetc(f)) != EOF;) {
        if (n + 2 > *cap) *l = realloc(*l, *cap = *cap ? *cap * 2 : 256);
        (*l)[n++] = (char)c;
        if (c == '\n') break;
    }
    if (n) (*l)[n] = 0;
    return n ? (long)n : -1;
}
static int replaceFile(const char *a, const char *b) { return MoveFileExA(a, b, MOVEFILE_REPLACE_EXISTING) ? 0 : 1; }
static void plainOut(void) { _setmode(_fileno(stdout), _O_BINARY); }
#else
static long cpus(void) { return sysconf(_SC_NPROCESSORS_ONLN); }
static long nextLine(char **l, size_t *cap, FILE *f) { return (long)getline(l, cap, f); }
static int replaceFile(const char *a, const char *b) { return rename(a, b); }
static void plainOut(void) {}
#endif

#define SR 22050
#define CLS 72
#define BLANK 71
#define RES (256.0 * 3 / SR)
typedef float v8 __attribute__((vector_size(32), aligned(4)));

#ifdef LIB
static int NT = 1;
#else
static int NT = 4;
#endif
static void *xalloc(size_t n) {
    void *p = calloc(1, n + 64);
    if (!p) { fprintf(stderr, "out of memory\n"); exit(3); }
    return p;
}
static float *fa(size_t n) { return (float *)xalloc(n * sizeof(float)); }

// ---------- a parallel for ----------
typedef struct { void (*fn)(void *, int); void *arg; int n; int *next; } Par;
static void *parRun(void *v) {
    Par *p = v;
    for (;;) {
        int i = __atomic_fetch_add(p->next, 1, __ATOMIC_RELAXED);
        if (i >= p->n) return 0;
        p->fn(p->arg, i);
    }
}
static void parallel(int n, void (*fn)(void *, int), void *arg) {
    int next = 0, t = NT < n ? NT : n, made = 0;
    pthread_t th[16];
    Par p = {fn, arg, n, &next};
    for (int i = 1; i < t && i < 16; i++)
        if (!pthread_create(&th[made], 0, parRun, &p)) made++;
    parRun(&p);
    for (int i = 0; i < made; i++) pthread_join(th[i], 0);
}

// ---------- one routine for every convolution and matrix product ----------
// out[c][y][x] = bias[c] + sum over k of A[c][k] * in[off[k] + y*rowStep + x*colStep], 16 outputs of a row at a time
typedef struct {
    const float *in; const int *off; int K, rowStep, colStep;
    const float *A;            // packed as [c/4][k][4]
    const float *bias; int cout, H, W;
    float *out; long plane; int outRow, outCol;
} Job;
#define KB 320
static void kernel4x16(const float *a, const float *b, int K, float *restrict acc) {
    v8 r0 = {0}, r1 = r0, r2 = r0, r3 = r0, r4 = r0, r5 = r0, r6 = r0, r7 = r0;
    for (int k = 0; k < K; k++, a += 4, b += 16) {
        v8 x = *(const v8 *)b, y = *(const v8 *)(b + 8);
        r0 += x * a[0]; r1 += y * a[0]; r2 += x * a[1]; r3 += y * a[1];
        r4 += x * a[2]; r5 += y * a[2]; r6 += x * a[3]; r7 += y * a[3];
    }
    v8 *o = (v8 *)acc;
    o[0] += r0; o[1] += r1; o[2] += r2; o[3] += r3; o[4] += r4; o[5] += r5; o[6] += r6; o[7] += r7;
}
static void jobRow(void *v, int y) {
    Job *j = v;
    int G = (j->cout + 3) / 4;
    float *acc = fa((size_t)G * 64), *pack = fa(KB * 16);
    for (int x0 = 0; x0 < j->W; x0 += 16) {
        int w = j->W - x0 < 16 ? j->W - x0 : 16;
        memset(acc, 0, sizeof(float) * G * 64);
        for (int k0 = 0; k0 < j->K; k0 += KB) {
            int kn = j->K - k0 < KB ? j->K - k0 : KB;
            const float *base = j->in + (long)y * j->rowStep + (long)x0 * j->colStep;
            for (int k = 0; k < kn; k++) {
                const float *s = base + j->off[k0 + k];
                float *d = pack + k * 16;
                if (w == 16 && j->colStep == 1) memcpy(d, s, 64);
                else {
                    for (int i = 0; i < w; i++) d[i] = s[i * j->colStep];
                    for (int i = w; i < 16; i++) d[i] = 0;
                }
            }
            for (int g = 0; g < G; g++) kernel4x16(j->A + ((long)g * j->K + k0) * 4, pack, kn, acc + g * 64);
        }
        for (int c = 0; c < j->cout; c++) {
            float *o = j->out + c * j->plane + (long)y * j->outRow + (long)x0 * j->outCol, b = j->bias ? j->bias[c] : 0;
            const float *a = acc + (c / 4) * 64 + (c % 4) * 16;
            for (int i = 0; i < w; i++) o[i * j->outCol] = a[i] + b;
        }
    }
    free(acc); free(pack);
}

// ---------- model file ----------
typedef struct { int n, d[4]; float *v; } Ten;
static Ten T_[96];
static int nT;
static void loadModel(const char *path) {
    FILE *f = fopen(path, "rb");
    char m[4];
    if (!f || fread(m, 1, 4, f) != 4 || memcmp(m, "LSM1", 4)) { fprintf(stderr, "cannot read the model\n"); exit(2); }
    int32_t h[7];
    while (fread(h, 4, 6, f) == 6) { // kind (0 float, 1 int8 with a scale per row), ndim, 4 dims
        Ten t = {h[1], {h[2], h[3], h[4], h[5]}, 0};
        size_t n = (size_t)h[2] * h[3] * h[4] * h[5];
        t.v = fa(n);
        int ok = 1;
        if (h[0] == 0) ok = fread(t.v, 4, n, f) == n;
        else {
            size_t rows = h[2], cols = n / rows;
            float *sc = fa(rows);
            int8_t *q = xalloc(n);
            ok = fread(sc, 4, rows, f) == rows && fread(q, 1, n, f) == n;
            for (size_t r = 0; r < rows; r++) for (size_t c = 0; c < cols; c++) t.v[r * cols + c] = q[r * cols + c] * sc[r];
            free(sc); free(q);
        }
        if (!ok || nT >= 96) { fprintf(stderr, "the model file is damaged\n"); exit(2); }
        T_[nT++] = t;
    }
    fclose(f);
}
static float *packRows(const float *w, int cout, int K) { // [cout][K] -> [cout/4][K][4]
    int G = (cout + 3) / 4;
    float *a = fa((size_t)G * K * 4);
    for (int c = 0; c < cout; c++) for (int k = 0; k < K; k++) a[((size_t)(c / 4) * K + k) * 4 + c % 4] = w[(size_t)c * K + k];
    return a;
}

// ---------- FFT ----------
typedef struct { int n; float *c, *s; int *rev; } Fft;
static Fft fftNew(int n) {
    Fft f = {n, fa(n), fa(n), xalloc(n * sizeof(int))};
    int b = 0;
    while ((1 << b) < n) b++;
    for (int i = 0; i < n; i++) {
        int r = 0;
        for (int k = 0; k < b; k++) if (i >> k & 1) r |= 1 << (b - 1 - k);
        f.rev[i] = r;
    }
    for (int len = 2, p = 0; len <= n; len <<= 1) for (int k = 0; k < len / 2; k++, p++) { f.c[p] = cosf(2 * (float)M_PI * k / len); f.s[p] = -sinf(2 * (float)M_PI * k / len); }
    return f;
}
static void fftRun(const Fft *f, float *re, float *im, int inv) {
    int n = f->n;
    for (int i = 0; i < n; i++) if (f->rev[i] > i) { int j = f->rev[i]; float t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; }
    for (int len = 2, p = 0; len <= n; p += len / 2, len <<= 1) {
        int h = len / 2;
        for (int i = 0; i < n; i += len) {
            float *restrict ar = re + i, *restrict ai = im + i, *restrict br = re + i + h, *restrict bi = im + i + h;
            const float *c = f->c + p, *s = f->s + p;
            float sg = inv ? -1.f : 1.f;
            for (int k = 0; k < h; k++) {
                float wr = c[k], wi = s[k] * sg, xr = br[k] * wr - bi[k] * wi, xi = br[k] * wi + bi[k] * wr;
                br[k] = ar[k] - xr; bi[k] = ai[k] - xi; ar[k] += xr; ai[k] += xi;
            }
        }
    }
}

// ---------- 1. vocals ----------
// tensors 0..: six down layers (weights, bias, norm scale, norm shift), six up layers (same), then the mask layer (weights, bias)
#define SF 2048
#define SH 512
#define ST 512
#define SB 1024
typedef struct { float *g, *b, *x; long n; float leak; int before; } Aff;
static void affRow(void *v, int c) {
    Aff *a = v;
    float *x = a->x + c * a->n, g = a->g[c], b = a->b[c], l = a->leak;
    if (a->before) for (long i = 0; i < a->n; i++) { float y = x[i] > 0 ? x[i] : 0; x[i] = y * g + b; }
    else for (long i = 0; i < a->n; i++) { float y = x[i] * g + b; x[i] = y > 0 ? y : y * l; }
}
typedef struct { const float *x; float *p; int C, H, W; } Pad;
#define PM 6
static void padRow(void *v, int c) {
    Pad *a = v;
    long pw = a->W + 2 * PM, pl = pw * (a->H + 2 * PM);
    for (int y = 0; y < a->H; y++) memcpy(a->p + c * pl + (y + PM) * pw + PM, a->x + ((long)c * a->H + y) * a->W, sizeof(float) * a->W);
}
static float *padded(const float *x, int C, int H, int W) {
    float *p = fa((size_t)C * (H + 2 * PM) * (W + 2 * PM));
    Pad a = {x, p, C, H, W};
    parallel(C, padRow, &a);
    return p;
}
// x [C][H][W] -> [cout][H/s][W/s]
static float *conv(const float *x, int C, int H, int W, const Ten *w, const float *bias, int k, int s, int pad, int dil) {
    int cout = w->d[0], K = C * k * k, pw = W + 2 * PM, H2 = H / s, W2 = W / s;
    long pl = (long)pw * (H + 2 * PM);
    float *p = padded(x, C, H, W), *A = packRows(w->v, cout, K), *o = fa((size_t)cout * H2 * W2);
    int *off = xalloc(sizeof(int) * K), n = 0;
    for (int c = 0; c < C; c++) for (int i = 0; i < k; i++) for (int j = 0; j < k; j++) off[n++] = (int)(c * pl + (PM - pad + i * dil) * (long)pw + PM - pad + j * dil);
    Job jb = {p, off, K, pw * s, s, A, bias, cout, H2, W2, o, (long)H2 * W2, W2, 1};
    parallel(H2, jobRow, &jb);
    free(p); free(A); free(off);
    return o;
}
// transposed, 5x5, stride 2: each output corner (even/odd row and column) is its own small convolution
static float *convUp(const float *x, int C, int H, int W, const Ten *w, const float *bias) {
    int cout = w->d[0], pw = W + 2 * PM, W2 = W * 2;
    long pl = (long)pw * (H + 2 * PM);
    float *p = padded(x, C, H, W), *o = fa((size_t)cout * H * 2 * W2);
    for (int py = 0; py < 2; py++) for (int px = 0; px < 2; px++) {
        int ys[3], xs[3], ny = 0, nx = 0;
        for (int d = 0; d < 5; d++) { if ((py + 1 - d) % 2 == 0) ys[ny++] = d; if ((px + 1 - d) % 2 == 0) xs[nx++] = d; }
        int K = C * ny * nx, n = 0, *off = xalloc(sizeof(int) * K);
        float *sub = fa((size_t)cout * K);
        for (int c = 0; c < C; c++) for (int i = 0; i < ny; i++) for (int j = 0; j < nx; j++, n++) {
            off[n] = (int)(c * pl + (PM + (py + 1 - ys[i]) / 2) * (long)pw + PM + (px + 1 - xs[j]) / 2);
            for (int q = 0; q < cout; q++) sub[(size_t)q * K + n] = w->v[(((size_t)q * C + c) * 5 + ys[i]) * 5 + xs[j]];
        }
        float *A = packRows(sub, cout, K);
        Job jb = {p, off, K, pw, 1, A, bias, cout, H, W, o + py * W2 + px, (long)H * 2 * W2, W2 * 2, 2};
        parallel(H, jobRow, &jb);
        free(off); free(sub); free(A);
    }
    free(p);
    return o;
}
static float *vocalNet(const float *mag, int st) { // [2][st][1024], st a multiple of 64: loudness of each frequency -> the part of it that is voice
    static const int ch[7] = {2, 16, 32, 64, 128, 256, 512};
    float *skip[6], *x = 0;
    int H = st, W = SB;
    for (int k = 0; k < 6; k++) {
        Ten *t = T_ + k * 4;
        skip[k] = conv(k ? x : mag, ch[k], H, W, t, t[1].v, 5, 2, 1, 1);
        free(x);
        H /= 2; W /= 2;
        long n = (long)ch[k + 1] * H * W;
        if (k == 5) break;
        x = fa(n);
        memcpy(x, skip[k], n * 4);
        Aff a = {t[2].v, t[3].v, x, (long)H * W, 0.2f, 0};
        parallel(ch[k + 1], affRow, &a);
    }
    x = skip[5];
    int C = 512;
    for (int k = 0; k < 6; k++) {
        Ten *t = T_ + 24 + k * 4;
        float *u = convUp(x, C, H, W, t, t[1].v);
        free(x);
        H *= 2; W *= 2;
        int co = t->d[0];
        long n = (long)H * W;
        Aff a = {t[2].v, t[3].v, u, n, 0, 1};
        parallel(co, affRow, &a);
        if (k == 5) { x = u; break; }
        int cs = ch[5 - k];
        x = fa((size_t)(cs + co) * n);
        memcpy(x, skip[4 - k], cs * n * 4);
        memcpy(x + cs * n, u, co * n * 4);
        free(skip[4 - k]); free(u);
        C = cs + co;
    }
    float *m = conv(x, 1, H, W, T_ + 48, T_[49].v, 4, 1, 3, 2);
    free(x);
    for (long i = 0; i < 2L * st * SB; i++) m[i] = mag[i] / (1 + expf(-m[i]));
    return m;
}
// stereo in, one channel of isolated voice out
static float *vocals(const float *L, const float *R, long n) {
    const float *in[2] = {L, R};
    float *o = fa(n + 4 * SF), *nm = fa(n + 4 * SF), win[SF];
    for (int i = 0; i < SF; i++) win[i] = 0.5f - 0.5f * cosf(2 * (float)M_PI * i / SF);
    Fft f = fftNew(SF);
    long frames = 1 + (n + SF) / SH;
    for (long f0 = 0; f0 < frames; f0 += ST) {
        // the last piece only has to be as long as what is left
        int st = frames - f0 >= ST ? ST : (int)((frames - f0 + 63) / 64 * 64);
        if (st < 128) st = 128;
        float *re = fa((size_t)ST * SF), *im = fa((size_t)ST * SF), *mag = fa(2L * st * SB);
        // left is the real part and right the imaginary part of one transform
        for (int t = 0; t < ST && f0 + t < frames; t++) {
            float *r = re + (long)t * SF, *i = im + (long)t * SF;
            long s = (f0 + t) * SH - SF;
            for (int k = 0; k < SF; k++) { long p = s + k; int ok = p >= 0 && p < n; r[k] = ok ? in[0][p] * win[k] : 0; i[k] = ok ? in[1][p] * win[k] : 0; }
            fftRun(&f, r, i, 0);
            for (int k = 0; k < SB; k++) {
                int q = (SF - k) % SF;
                float ar = r[k] + r[q], ai = i[k] - i[q], br = i[k] + i[q], bi = r[q] - r[k];
                mag[(long)t * SB + k] = sqrtf(ar * ar + ai * ai); // twice the size: the network learned at 44100 samples a second
                mag[((long)st + t) * SB + k] = sqrtf(br * br + bi * bi);
            }
        }
        float *v = vocalNet(mag, st);
        for (int t = 0; t < ST && f0 + t < frames; t++) {
            float *r = re + (long)t * SF, *i = im + (long)t * SF, sr[SF], si[SF];
            memset(sr, 0, sizeof sr); memset(si, 0, sizeof si);
            for (int k = 0; k < SB; k++) {
                int q = (SF - k) % SF;
                float ar = (r[k] + r[q]) / 2, ai = (i[k] - i[q]) / 2, br = (i[k] + i[q]) / 2, bi = (r[q] - r[k]) / 2, m[2];
                for (int c = 0; c < 2; c++) { float a = v[((long)c * st + t) * SB + k], b = mag[((long)c * st + t) * SB + k] - a; if (b < 0) b = 0; m[c] = (a * a + 5e-11f) / (a * a + b * b + 1e-10f); }
                float xr = (ar * m[0] + br * m[1]) / 2, xi = (ai * m[0] + bi * m[1]) / 2;
                sr[k] = xr; si[k] = xi;
                if (q != k) { sr[q] = xr; si[q] = -xi; }
            }
            fftRun(&f, sr, si, 1);
            long s = (f0 + t) * SH - SF;
            for (int k = 0; k < SF; k++) { long p = s + k; if (p >= 0 && p < n) { o[p] += sr[k] / SF * win[k]; nm[p] += win[k] * win[k]; } }
        }
        free(re); free(im); free(mag); free(v);
    }
    for (long i = 0; i < n; i++) o[i] /= nm[i] > 1e-6f ? nm[i] : 1e-6f;
    free(nm); free(f.c); free(f.s); free(f.rev);
    return o;
}

// ---------- 2. sung sounds ----------
// tensors from 50: first layer w,b; norm1 g,b; conv1 w,b; norm2 g,b; conv2 w,b; full w,b; lstm fwd w,b; back w,b; two gate layers fwd w,b back w,b; classes w,b
#define M_ 128
static float gel[4097];
static float gelu(float x) {
    if (!(x > -5)) return 0;
    if (x >= 5) return x;
    float p = (x + 5) * 409.6f;
    int i = (int)p;
    if (i > 4095) i = 4095;
    return gel[i] + (gel[i + 1] - gel[i]) * (p - i);
}
typedef struct { const float *mel; long T; float *out; const Ten *t; } Ac;
static void normGelu(float *x, long rows, const float *g, const float *b) {
    for (long r = 0; r < rows; r++, x += M_) {
        float m = 0, v = 0;
        for (int i = 0; i < M_; i++) m += x[i];
        m /= M_;
        for (int i = 0; i < M_; i++) v += (x[i] - m) * (x[i] - m);
        v = 1 / sqrtf(v / M_ + 1e-5f);
        for (int i = 0; i < M_; i++) x[i] = gelu((x[i] - m) * v * g[i] + b[i]);
    }
}
static float *turned(const Ten *w) { // the file has frequency before time; here time comes first
    int C = w->d[1], co = w->d[0];
    float *o = fa((size_t)co * C * 9);
    for (int i = 0; i < co * C; i++) for (int a = 0; a < 3; a++) for (int b = 0; b < 3; b++) o[i * 9 + a * 3 + b] = w->v[i * 9 + b * 3 + a];
    return o;
}
typedef struct { const float *x; long T; int in; const float *W, *b; float *out; } Ls;
static void lstmDir(void *v, int dir) { // the one layer with a memory
    Ls *L = (Ls *)v + dir;
    float h[256] = {0}, c[256] = {0}, *y = fa(1024);
    for (long s = 0; s < L->T; s++) {
        long t = dir ? L->T - 1 - s : s;
        memcpy(y, L->b, 4096);
        for (int j = 0; j < 512; j += 4) { // weights are stored by column
            float x[4];
            for (int q = 0; q < 4; q++) x[q] = j < 256 ? L->x[(j + q) * L->T + t] : h[j + q - 256];
            const float *w0 = L->W + (long)j * 1024, *w1 = w0 + 1024, *w2 = w1 + 1024, *w3 = w2 + 1024;
            for (int i = 0; i < 1024; i++) y[i] += w0[i] * x[0] + w1[i] * x[1] + w2[i] * x[2] + w3[i] * x[3];
        }
        for (int i = 0; i < 256; i++) {
            float ig = 1 / (1 + expf(-y[i])), fg = 1 / (1 + expf(-y[i + 256])), g = tanhf(y[i + 512]), og = 1 / (1 + expf(-y[i + 768]));
            c[i] = fg * c[i] + ig * g;
            h[i] = og * tanhf(c[i]);
            L->out[((long)dir * 256 + i) * L->T + t] = h[i];
        }
    }
    free(y);
}
typedef struct { float *y, *out; long T; } Gt;
static void gateRow(void *v, int i) {
    Gt *g = v;
    const float *a = g->y + i * g->T, *b = a + 256 * g->T, *c = b + 256 * g->T;
    float *o = g->out + i * g->T;
    for (long t = 0; t < g->T; t++) o[t] = tanhf(tanhf(b[t]) / (1 + expf(-a[t]))) / (1 + expf(-c[t]));
}
static float *product(const float *x, int in, long T, const float *w, const float *b, int out) { // [in][T] -> [out][T]
    float *A = packRows(w, out, in), *o = fa((size_t)out * T);
    int *off = xalloc(sizeof(int) * in);
    int B = 64, rows = (int)((T + B - 1) / B);
    // rows of 64 frames, so the work spreads over the threads; the tail is padded
    float *xp = fa((size_t)in * rows * B), *op = fa((size_t)out * rows * B);
    for (int k = 0; k < in; k++) { off[k] = k * rows * B; memcpy(xp + (long)k * rows * B, x + k * T, T * 4); }
    Job j = {xp, off, in, B, 1, A, b, out, rows, B, op, (long)rows * B, B, 1};
    parallel(rows, jobRow, &j);
    for (int k = 0; k < out; k++) memcpy(o + k * T, op + (long)k * rows * B, T * 4);
    free(A); free(off); free(xp); free(op);
    return o;
}
static float *sounds(const float *x, long n, long *outT) { // voice at 22050 -> log chances [T][72]
    const Ten *t = T_ + 50;
    if (gel[4096] == 0) for (int i = 0; i <= 4096; i++) { float q = i / 409.6f - 5; gel[i] = 0.5f * q * (1 + erff(q / sqrtf(2))); }
    long F = 1 + n / 256, T = F / 3;
    F = T * 3;
    // mel spectrogram
    float win[512], *fb = fa(257 * M_), *mel = fa((size_t)F * M_), *re = fa(512), *im = fa(512), pt[M_ + 2];
    for (int i = 0; i < 512; i++) win[i] = 0.5f - 0.5f * cosf(2 * (float)M_PI * i / 512);
    for (int i = 0; i < M_ + 2; i++) pt[i] = 700 * (powf(10, 2595 * log10f(1 + 11025.f / 700) * i / (M_ + 1) / 2595) - 1);
    for (int k = 0; k < 257; k++) for (int m = 0; m < M_; m++) {
        float q = 11025.f * k / 256, a = (q - pt[m]) / (pt[m + 1] - pt[m]), b = (pt[m + 2] - q) / (pt[m + 2] - pt[m + 1]), z = a < b ? a : b;
        fb[k * M_ + m] = z > 0 ? z : 0;
    }
    Fft f = fftNew(512);
    for (long s = 0; s < F; s++) {
        for (int i = 0; i < 512; i++) { long p = s * 256 - 256 + i; if (p < 0) p = -p; if (p >= n) p = 2 * (n - 1) - p; re[i] = p >= 0 && p < n ? x[p] * win[i] : 0; im[i] = 0; }
        fftRun(&f, re, im, 0);
        for (int k = 0; k < 257; k++) { float e = re[k] * re[k] + im[k] * im[k]; const float *w = fb + k * M_; float *d = mel + s * M_; for (int m = 0; m < M_; m++) d[m] += e * w[m]; }
    }
    free(f.c); free(f.s); free(f.rev); free(fb); free(re); free(im);
    // convolutions, a stretch at a time
    float *flat = fa((size_t)2048 * T);
    Ten w0 = t[0], w1 = t[4], w2 = t[8];
    w0.v = turned(&t[0]); w1.v = turned(&t[4]); w2.v = turned(&t[8]);
    for (long a = 0; a < F; a += 768) {
        long lo = a >= 6 ? a - 6 : 0, hi = a + 774 < F ? a + 774 : F, H = hi - lo, end = a + 768 < F ? a + 768 : F;
        float *c0 = conv(mel + lo * M_, 1, (int)H, M_, &w0, t[1].v, 3, 1, 1, 1);
        long N = 32 * H * M_;
        for (long i = 0; i < N; i++) if (c0[i] < 0) c0[i] = 0;
        float *y = fa(N), *z;
        memcpy(y, c0, N * 4);
        normGelu(y, 32 * H, t[2].v, t[3].v);
        z = conv(y, 32, (int)H, M_, &w1, t[5].v, 3, 1, 1, 1);
        free(y);
        normGelu(z, 32 * H, t[6].v, t[7].v);
        y = conv(z, 32, (int)H, M_, &w2, t[9].v, 3, 1, 1, 1);
        for (long i = 0; i < N; i++) y[i] += c0[i];
        for (int c = 0; c < 32; c++) for (long s = a / 3; s < end / 3; s++) for (int m = 0; m < 64; m++) {
            float best = -1e30f;
            for (int q = 0; q < 3; q++) { const float *r = y + (c * H + (s * 3 + q - lo)) * M_ + m * 2; if (r[0] > best) best = r[0]; if (r[1] > best) best = r[1]; }
            flat[(long)(c * 64 + m) * T + s] = best;
        }
        free(c0); free(y); free(z);
    }
    free(w0.v); free(w1.v); free(w2.v); free(mel);
    float *h = product(flat, 2048, T, t[10].v, t[11].v, 256), *o = fa((size_t)512 * T);
    free(flat);
    Ls ls[2];
    float *cw[2];
    for (int d = 0; d < 2; d++) {
        cw[d] = fa(1024 * 512);
        for (int r = 0; r < 1024; r++) for (int c = 0; c < 512; c++) cw[d][c * 1024 + r] = t[12 + d * 2].v[r * 512 + c];
        ls[d] = (Ls){h, T, 256, cw[d], t[13 + d * 2].v, o};
    }
    parallel(2, lstmDir, ls);
    free(h); free(cw[0]); free(cw[1]);
    for (int k = 0; k < 2; k++) {
        float *nx = fa((size_t)512 * T);
        for (int d = 0; d < 2; d++) {
            const Ten *w = t + 16 + k * 4 + d * 2;
            float *y = product(o, 512, T, w[0].v, w[1].v, 768);
            Gt g = {y, nx + (long)d * 256 * T, T};
            parallel(256, gateRow, &g);
            free(y);
        }
        free(o);
        o = nx;
    }
    float *y = product(o, 512, T, t[24].v, t[25].v, CLS), *p = fa((size_t)T * CLS);
    free(o);
    for (long s = 0; s < T; s++) {
        float mx = -1e30f, sum = 0;
        for (int c = 0; c < CLS; c++) if (y[c * T + s] > mx) mx = y[c * T + s];
        for (int c = 0; c < CLS; c++) sum += expf(y[c * T + s] - mx);
        for (int c = 0; c < CLS; c++) p[s * CLS + c] = y[c * T + s] - mx - logf(sum);
    }
    free(y);
    *outT = T;
    return p;
}

// Voices that were made higher or lower than anybody sings (sped up, slowed down, tuned) are hard to make out for a network that learned from
// ordinary ones. So it also hears the voice a good deal lower and higher, and what it is surest of counts most: the share of the sung moments
// in which it names one sound clearly says very well which pitch is right.
#define PITCH 5
static const float PIT[PITCH] = {1, 0.8f, 1.25f, 0.64f, 1.5f};
static float *slower(const float *x, long n, float f, long *outN) { // the same sound read at another speed
    long m = (long)(n / f);
    float cut = f > 1 ? 1 / f : 1;
    int half = (int)ceilf(12 / cut);
    float *o = fa(m + 1), *tab = fa((half + 2) * 128);
    for (int i = 0; i < (half + 1) * 128; i++) { float d = i / 128.f, a = (float)M_PI * d * cut * 0.96f; tab[i] = d > half ? 0 : (d ? sinf(a) / a : 1) * cut * 0.96f * (0.5f + 0.5f * cosf((float)M_PI * d / half)); }
    for (long i = 0; i < m; i++) {
        double p = i * (double)f;
        long q = (long)p, a = q - half + 1 < 0 ? 0 : q - half + 1, b = q + half >= n ? n - 1 : q + half;
        float s = 0;
        for (long k = a; k <= b; k++) s += x[k] * tab[(int)(fabs(p - k) * 128 + 0.5)];
        o[i] = s;
    }
    free(tab);
    *outN = m;
    return o;
}
// chances (not logs) [T][CLS] of the voice at this pitch, on the same frames as at its own
static float *soundsAt(const float *v, long n, float f, long T) {
    long m, k;
    float *x = slower(v, n, f, &m), *p = sounds(x, m, &k), *o = fa((size_t)T * CLS);
    free(x);
    for (long t = 0; t < T && k > 0; t++) {
        long a = (long)(t / f + 0.5f), b = (long)((t + 1) / f + 0.5f);
        if (b <= a) a = (long)((t + 0.5f) / f), b = a + 1;
        if (a >= k) a = k - 1;
        if (b > k) b = k;
        float *q = o + t * CLS, sum = 0;
        q[BLANK] = 1;
        for (long i = a; i < b; i++) { const float *r = p + i * CLS; for (int c = 0; c < BLANK; c++) q[c] = fmaxf(q[c], expf(r[c])); q[BLANK] = fminf(q[BLANK], expf(r[BLANK])); }
        for (int c = 0; c < CLS; c++) sum += q[c];
        for (int c = 0; c < CLS; c++) q[c] /= sum;
    }
    free(p);
    return o;
}
static void clearness(const float *p, long T, float *peaks, float *sung) { // how many moments are sung, and how many of those are clear
    for (long t = 0; t < T; t++, p += CLS) {
        if (p[BLANK] > 0.5f) continue;
        float m = 0;
        for (int c = 0; c < 69; c++) m = fmaxf(m, p[c]);
        *sung += 1; *peaks += m > 0.5f;
    }
}

// ---------- any sample rate -> 22050 ----------
static float *resample(const int16_t *x, long n, int ch, int c, double rate, double start, long *outN) {
    double step = rate / SR, cut = step > 1 ? 1 / step : 1;
    long m = (long)((n - start) / step);
    if (m < 0) m = 0;
    int half = (int)ceil(16 / cut);
    float *o = fa(m + 1), *tab = fa((half + 2) * 256);
    for (int i = 0; i < (half + 1) * 256; i++) { double d = i / 256.0, a = M_PI * d * cut * 0.96; tab[i] = d > half ? 0 : (float)((d ? sin(a) / a : 1) * cut * 0.96 * (0.5 + 0.5 * cos(M_PI * d / half))); }
    for (long i = 0; i < m; i++) {
        double p = start + i * step;
        long q = (long)floor(p);
        float s = 0;
        for (long k = q - half + 1; k <= q + half; k++) if (k >= 0 && k < n) s += x[k * ch + c] * tab[(int)(fabs(p - k) * 256 + 0.5)];
        o[i] = s / 32768;
    }
    free(tab);
    *outN = m;
    return o;
}

// ---------- 3. lining the lyrics up ----------
// Words are runs of sounds. The best path through all of them is found frame by frame (Viterbi), with room for silence, for sounds that
// are not in the lyrics (between lines), and for words in brackets that may not be sung at all.
// Singers bend their sounds, and some sit close together. For every sound: what the network tends to hear instead (from songs with words timed by
// hand), in hundredths of how often it gets it right. A tenth of that counts as if it had heard the right one
typedef struct { uint8_t sung, said, w; } Mix;
static const Mix MIX[] = {
    {1, 2, 5}, {1, 8, 8}, {1, 37, 11}, {1, 42, 7}, {1, 48, 5}, {1, 50, 6}, {1, 56, 6}, {1, 64, 15}, {1, 70, 5}, {2, 1, 76}, {2, 8, 11}, {2, 20, 35}, {2,
    31, 5}, {2, 37, 35}, {2, 42, 22}, {2, 43, 10}, {2, 45, 9}, {2, 46, 14}, {2, 48, 8}, {2, 50, 25}, {2, 53, 7}, {2, 56, 8}, {2, 64, 44}, {2, 70, 13}, {3,
    4, 11}, {3, 10, 21}, {3, 11, 6}, {3, 15, 10}, {3, 16, 15}, {3, 17, 24}, {3, 22, 17}, {3, 26, 5}, {3, 32, 6}, {3, 33, 24}, {3, 39, 16}, {3, 54, 10},
    {3, 58, 15}, {3, 68, 4}, {4, 3, 8}, {4, 10, 5}, {4, 14, 10}, {4, 15, 10}, {4, 16, 6}, {4, 17, 5}, {4, 18, 18}, {4, 24, 11}, {4, 26, 33}, {4, 33, 4},
    {4, 36, 4}, {4, 39, 10}, {4, 54, 14}, {5, 3, 4}, {5, 4, 33}, {5, 10, 5}, {5, 11, 6}, {5, 14, 32}, {5, 15, 19}, {5, 16, 7}, {5, 18, 5}, {5, 24, 13},
    {5, 26, 54}, {5, 28, 21}, {5, 39, 12}, {5, 54, 8}, {5, 58, 6}, {5, 61, 12}, {8, 1, 8}, {8, 13, 16}, {8, 31, 5}, {8, 37, 7}, {8, 48, 8}, {8, 50, 11},
    {8, 56, 25}, {8, 64, 5}, {8, 70, 8}, {10, 3, 34}, {10, 4, 7}, {10, 11, 6}, {10, 15, 12}, {10, 16, 6}, {10, 17, 9}, {10, 22, 21}, {10, 24, 18}, {10,
    26, 15}, {10, 32, 8}, {10, 33, 12}, {10, 39, 7}, {10, 54, 6}, {10, 58, 7}, {10, 68, 5}, {11, 3, 5}, {11, 4, 5}, {11, 14, 17}, {11, 15, 21}, {11, 16,
    7}, {11, 17, 8}, {11, 18, 10}, {11, 22, 9}, {11, 24, 7}, {11, 26, 8}, {11, 33, 11}, {11, 39, 6}, {11, 54, 7}, {11, 58, 5}, {12, 1, 14}, {12, 8, 32},
    {12, 13, 100}, {12, 20, 4}, {12, 31, 24}, {12, 37, 12}, {12, 48, 27}, {12, 49, 5}, {12, 50, 12}, {12, 56, 99}, {12, 64, 10}, {12, 70, 29}, {13, 8,
    10}, {13, 12, 13}, {13, 31, 9}, {13, 48, 5}, {13, 56, 25}, {13, 70, 11}, {14, 4, 5}, {14, 15, 6}, {14, 26, 10}, {14, 54, 5}, {15, 4, 8}, {15, 10, 5},
    {15, 11, 4}, {15, 18, 6}, {15, 22, 5}, {15, 24, 6}, {15, 26, 15}, {15, 33, 4}, {15, 54, 18}, {16, 17, 8}, {16, 18, 10}, {16, 33, 6}, {16, 58, 6}, {17,
    3, 10}, {17, 4, 4}, {17, 16, 14}, {17, 18, 19}, {17, 33, 12}, {17, 39, 5}, {17, 58, 7}, {18, 4, 8}, {18, 16, 14}, {18, 17, 16}, {18, 26, 10}, {18, 40,
    9}, {20, 1, 5}, {20, 8, 4}, {20, 31, 14}, {20, 45, 6}, {20, 46, 6}, {20, 48, 8}, {20, 50, 5}, {20, 56, 6}, {20, 63, 6}, {20, 64, 19}, {20, 70, 11},
    {22, 3, 55}, {22, 4, 18}, {22, 10, 34}, {22, 11, 21}, {22, 14, 9}, {22, 15, 49}, {22, 16, 25}, {22, 17, 26}, {22, 18, 16}, {22, 24, 8}, {22, 26, 25},
    {22, 32, 12}, {22, 33, 29}, {22, 39, 15}, {22, 54, 17}, {22, 58, 13}, {22, 68, 7}, {24, 26, 10}, {24, 36, 13}, {26, 3, 5}, {26, 4, 25}, {26, 10, 9},
    {26, 14, 11}, {26, 15, 15}, {26, 16, 6}, {26, 17, 6}, {26, 18, 15}, {26, 22, 6}, {26, 24, 23}, {26, 32, 4}, {26, 36, 5}, {26, 39, 7}, {28, 3, 5}, {28,
    4, 19}, {28, 5, 16}, {28, 11, 9}, {28, 14, 46}, {28, 15, 43}, {28, 16, 5}, {28, 17, 5}, {28, 18, 8}, {28, 22, 13}, {28, 24, 47}, {28, 26, 100}, {28,
    36, 8}, {28, 39, 4}, {28, 61, 23}, {31, 8, 5}, {31, 13, 11}, {31, 20, 10}, {31, 48, 8}, {31, 56, 15}, {31, 62, 5}, {31, 63, 8}, {31, 64, 6}, {31, 70,
    8}, {32, 3, 12}, {32, 4, 11}, {32, 10, 15}, {32, 15, 12}, {32, 16, 18}, {32, 17, 13}, {32, 18, 32}, {32, 22, 11}, {32, 24, 5}, {32, 26, 21}, {32, 33,
    5}, {32, 36, 5}, {32, 39, 4}, {32, 40, 4}, {33, 3, 5}, {33, 16, 4}, {33, 58, 7}, {36, 4, 7}, {36, 18, 6}, {36, 24, 38}, {36, 26, 13}, {36, 32, 5},
    {37, 1, 26}, {37, 2, 6}, {37, 8, 28}, {37, 12, 5}, {37, 13, 11}, {37, 20, 7}, {37, 31, 8}, {37, 42, 10}, {37, 45, 5}, {37, 48, 17}, {37, 50, 43}, {37,
    53, 7}, {37, 56, 44}, {37, 64, 16}, {37, 70, 17}, {39, 3, 21}, {39, 4, 32}, {39, 10, 7}, {39, 11, 6}, {39, 14, 6}, {39, 15, 6}, {39, 16, 17}, {39, 17,
    16}, {39, 18, 15}, {39, 22, 5}, {39, 24, 10}, {39, 26, 30}, {39, 33, 9}, {39, 54, 6}, {39, 58, 6}, {39, 68, 4}, {40, 4, 8}, {40, 15, 17}, {40, 16, 9},
    {40, 17, 18}, {40, 18, 90}, {40, 26, 23}, {40, 32, 10}, {40, 36, 5}, {40, 56, 5}, {41, 1, 17}, {41, 2, 5}, {41, 8, 22}, {41, 13, 5}, {41, 19, 4}, {41,
    20, 39}, {41, 26, 6}, {41, 31, 17}, {41, 37, 27}, {41, 42, 10}, {41, 45, 6}, {41, 46, 8}, {41, 48, 57}, {41, 49, 12}, {41, 50, 21}, {41, 53, 6}, {41,
    56, 49}, {41, 62, 6}, {41, 63, 56}, {41, 64, 28}, {41, 70, 19}, {42, 1, 49}, {42, 2, 10}, {42, 8, 8}, {42, 20, 28}, {42, 31, 6}, {42, 37, 100}, {42,
    41, 12}, {42, 43, 7}, {42, 45, 11}, {42, 46, 8}, {42, 48, 14}, {42, 49, 4}, {42, 50, 12}, {42, 53, 7}, {42, 56, 7}, {42, 64, 65}, {42, 70, 19}, {43,
    1, 60}, {43, 2, 13}, {43, 8, 12}, {43, 20, 34}, {43, 31, 5}, {43, 37, 10}, {43, 41, 4}, {43, 42, 30}, {43, 45, 29}, {43, 46, 37}, {43, 48, 19}, {43,
    49, 9}, {43, 53, 13}, {43, 56, 5}, {43, 63, 8}, {43, 64, 48}, {43, 70, 41}, {45, 1, 31}, {45, 2, 7}, {45, 8, 8}, {45, 18, 4}, {45, 19, 4}, {45, 20,
    70}, {45, 31, 12}, {45, 37, 16}, {45, 42, 29}, {45, 43, 5}, {45, 46, 25}, {45, 48, 18}, {45, 50, 17}, {45, 53, 4}, {45, 56, 18}, {45, 62, 7}, {45, 63,
    9}, {45, 64, 93}, {45, 70, 24}, {46, 1, 30}, {46, 2, 8}, {46, 8, 5}, {46, 20, 100}, {46, 31, 12}, {46, 37, 14}, {46, 42, 42}, {46, 43, 25}, {46, 45,
    28}, {46, 48, 11}, {46, 49, 4}, {46, 50, 10}, {46, 53, 6}, {46, 56, 18}, {46, 62, 6}, {46, 63, 4}, {46, 64, 59}, {46, 70, 41}, {48, 1, 20}, {48, 8,
    45}, {48, 12, 7}, {48, 13, 19}, {48, 20, 24}, {48, 31, 35}, {48, 37, 31}, {48, 41, 7}, {48, 42, 7}, {48, 45, 6}, {48, 49, 17}, {48, 50, 17}, {48, 53,
    12}, {48, 56, 59}, {48, 62, 7}, {48, 64, 34}, {48, 70, 28}, {49, 1, 46}, {49, 2, 5}, {49, 8, 25}, {49, 10, 5}, {49, 12, 4}, {49, 13, 11}, {49, 20,
    18}, {49, 31, 27}, {49, 37, 19}, {49, 41, 9}, {49, 42, 7}, {49, 46, 4}, {49, 48, 46}, {49, 50, 17}, {49, 53, 18}, {49, 56, 50}, {49, 58, 6}, {49, 62,
    4}, {49, 63, 4}, {49, 64, 41}, {49, 70, 30}, {50, 1, 12}, {50, 2, 4}, {50, 8, 30}, {50, 13, 14}, {50, 20, 8}, {50, 31, 13}, {50, 37, 31}, {50, 42, 5},
    {50, 48, 15}, {50, 53, 5}, {50, 56, 53}, {50, 64, 20}, {50, 70, 19}, {53, 1, 7}, {53, 8, 15}, {53, 13, 5}, {53, 20, 8}, {53, 31, 8}, {53, 37, 9}, {53,
    46, 4}, {53, 48, 16}, {53, 49, 13}, {53, 50, 21}, {53, 56, 16}, {53, 62, 9}, {53, 63, 4}, {53, 64, 35}, {53, 70, 19}, {54, 3, 15}, {54, 4, 15}, {54,
    11, 7}, {54, 14, 17}, {54, 15, 39}, {54, 16, 7}, {54, 17, 7}, {54, 18, 9}, {54, 22, 4}, {54, 26, 8}, {54, 33, 9}, {54, 39, 6}, {56, 1, 6}, {56, 8,
    17}, {56, 12, 8}, {56, 13, 28}, {56, 31, 15}, {56, 37, 10}, {56, 48, 14}, {56, 50, 12}, {56, 64, 7}, {56, 70, 16}, {58, 3, 5}, {58, 16, 8}, {58, 17,
    5}, {58, 33, 16}, {59, 3, 4}, {59, 4, 38}, {59, 10, 4}, {59, 11, 7}, {59, 14, 4}, {59, 15, 69}, {59, 16, 25}, {59, 17, 30}, {59, 18, 37}, {59, 22, 5},
    {59, 24, 33}, {59, 26, 88}, {59, 32, 12}, {59, 36, 5}, {59, 39, 28}, {59, 40, 10}, {59, 54, 9}, {59, 56, 5}, {61, 14, 12}, {61, 15, 6}, {61, 24, 56},
    {61, 26, 22}, {61, 28, 9}, {61, 36, 7}, {62, 1, 9}, {62, 8, 34}, {62, 13, 14}, {62, 20, 19}, {62, 31, 54}, {62, 37, 35}, {62, 42, 8}, {62, 46, 4},
    {62, 48, 28}, {62, 49, 11}, {62, 50, 27}, {62, 53, 12}, {62, 56, 51}, {62, 63, 6}, {62, 64, 47}, {62, 70, 25}, {63, 8, 7}, {63, 13, 7}, {63, 20, 17},
    {63, 31, 42}, {63, 48, 5}, {63, 50, 6}, {63, 53, 6}, {63, 56, 10}, {63, 64, 7}, {63, 70, 10}, {64, 1, 29}, {64, 2, 6}, {64, 8, 14}, {64, 13, 5}, {64,
    20, 29}, {64, 31, 13}, {64, 37, 11}, {64, 42, 17}, {64, 45, 12}, {64, 46, 8}, {64, 48, 17}, {64, 49, 8}, {64, 50, 14}, {64, 53, 8}, {64, 56, 21}, {64,
    62, 6}, {64, 70, 16}, {68, 3, 26}, {68, 4, 33}, {68, 10, 11}, {68, 15, 15}, {68, 16, 9}, {68, 17, 21}, {68, 18, 4}, {68, 22, 9}, {68, 24, 15}, {68,
    26, 31}, {68, 39, 36}, {68, 54, 13}, {68, 58, 5}, {70, 1, 25}, {70, 8, 41}, {70, 12, 11}, {70, 13, 40}, {70, 20, 34}, {70, 31, 20}, {70, 37, 19}, {70,
    42, 8}, {70, 43, 5}, {70, 45, 9}, {70, 46, 11}, {70, 48, 21}, {70, 49, 9}, {70, 50, 27}, {70, 53, 7}, {70, 56, 57}, {70, 62, 9}, {70, 64, 27}
};
static void forgive(float *lp, long T) {
    int n = sizeof MIX / sizeof MIX[0];
    for (long t = 0; t < T; t++) {
        float *p = lp + t * CLS, q[CLS], r[CLS];
        for (int c = 0; c < CLS; c++) r[c] = q[c] = expf(p[c]);
        for (int i = 0; i < n; i++) r[MIX[i].sung] += q[MIX[i].said] * MIX[i].w * 0.001f;
        for (int c = 0; c < BLANK; c++) p[c] = logf(r[c] + 1e-12f);
    }
}
typedef struct {
    float fill;    // price of a frame of singing that is not in the lyrics
    float skip;    // price of leaving out an optional word
    float floor_;  // no single frame may count for less than this
    float endLine; // price of each line left over at the end of a fully heard song
    float bonus;   // reward for each sound placed, so that a song heard only in part is not explained as silence
    float lam, tol, cap; // pull toward known line times: price per second, free seconds, most it can cost
    float slow;    // price of a frame between two sounds of the same line: its words belong together
} Opt;
#define MAXP 6
#ifndef HELD
#define HELD 0.3f
#endif
#define ANYVOWEL (CLS + 1) // for writing that does not say how it is read: some vowel
static const char VOWEL[CLS] = {[0] = 1, [1] = 1, [2] = 1, [6] = 1, [7] = 1, [8] = 1, [9] = 1, [12] = 1, [13] = 1, [19] = 1, [20] = 1, [21] = 1, [30] = 1, [31] = 1, [35] = 1, [37] = 1, [41] = 1, [42] = 1, [43] = 1, [44] = 1, [45] = 1, [46] = 1, [47] = 1, [48] = 1, [49] = 1, [50] = 1, [51] = 1, [52] = 1, [53] = 1, [56] = 1, [62] = 1, [63] = 1, [64] = 1};
typedef struct { int emit, n, p[MAXP], tok; float c[MAXP], b[MAXP]; int line; } St; // b: how many sounds this step claims; each earns a bonus, but only where the song was heard
static void link_(St *s, int from, float c, float b) { if (from >= 0 && s->n < MAXP) { s->p[s->n] = from; s->b[s->n] = b; s->c[s->n++] = c; } }

// ids/wordAt: sounds of word w are ids[wordAt[w]..wordAt[w+1]); returns the total, fills start/end (frames, -1 if not reached) and conf
float lineUp(const float *lp, const uint8_t *heard, int T, const int *ids, const int *wordAt, const int *wordLine, const int *wordOpt, int nW,
             const float *prior, int whole, const Opt *op, int *ws, int *we, float *conf) {
    int nTok = 0, nS = 0;
    int *tid = xalloc(sizeof(int) * (wordAt[nW] + nW + 1)), *tw = xalloc(sizeof(int) * (wordAt[nW] + nW + 1));
    char *lineFirst = xalloc(wordAt[nW] + nW + 1);
    for (int w = 0; w < nW; w++) {
        int newLine = w == 0 || wordLine[w] != wordLine[w - 1];
        if (w) { tid[nTok] = 69; tw[nTok++] = -1 - w; } // the gap between words is a sound of its own
        for (int k = wordAt[w]; k < wordAt[w + 1]; k++) { tid[nTok] = ids[k]; tw[nTok] = w; lineFirst[nTok++] = newLine && k == wordAt[w]; }
    }
    St *st = xalloc(sizeof(St) * (nTok * 3 + 4));
    int *Bs = xalloc(sizeof(int) * (nTok + 1)), *Ks = xalloc(sizeof(int) * (nTok + 1)), *Fs = xalloc(sizeof(int) * (nTok + 1));
    for (int j = 0; j < nTok; j++) {
        int prevK = j ? Ks[j - 1] : -1;
        Fs[j] = -1;
        if (lineFirst[j]) { // F: singing that is not in the lyrics
            Fs[j] = nS;
            St *f = &st[nS++];
            f->emit = -1; f->tok = -1; f->line = -1;
            link_(f, nS - 1, 0, 0); link_(f, prevK, 0, 0); link_(f, nS, 0, 0);
        }
        Bs[j] = nS;
        St *b = &st[nS++];
        b->emit = lineFirst[j] ? BLANK : CLS + 2; b->tok = -1; b->line = -1;
        link_(b, nS - 1, 0, 0); link_(b, prevK, 0, 0); link_(b, Fs[j], 0, 0);
        Ks[j] = nS;
        St *k = &st[nS++];
        k->emit = tid[j]; k->tok = j; k->line = lineFirst[j] ? wordLine[tw[j]] : -1;
        link_(k, nS - 1, 0, 0); link_(k, Bs[j], 0, op->bonus); link_(k, Fs[j], 0, op->bonus);
        if (j && (tid[j] != tid[j - 1] || tid[j] == ANYVOWEL)) link_(k, prevK, 0, op->bonus);
    }
    // the way around each optional word: from before it (and the gap in front of it) to the gap after it
    int tokOf = 0;
    for (int w = 0, j = 0; w < nW; w++) {
        int first = j, len = wordAt[w + 1] - wordAt[w] + (w ? 1 : 0);
        j += len;
        if (wordOpt[w] && j < nTok) {
            int from = first ? Ks[first - 1] : Bs[0];
            link_(&st[Ks[j]], from, op->skip, op->bonus - op->bonus * len); link_(&st[Bs[j]], from, op->skip, -op->bonus * len);
        }
        tokOf = j;
    }
    (void)tokOf;
    int t0 = 0, t1 = T;
    while (t0 < T && !heard[t0]) t0++;
    while (t1 > t0 && !heard[t1 - 1]) t1--;
    int N = t1 - t0, nH = 0;
    for (int w = 0; w < nW; w++) { ws[w] = we[w] = -1; conf[w] = 0; }
    if (N < 2 || nS < 2) { free(st); free(Bs); free(Ks); free(Fs); free(tid); free(tw); free(lineFirst); return -1e9f; }
    uint8_t *bp = xalloc((size_t)N * nS);
    float *d = fa(nS), *e = fa(nS);
    int fromTop = t0 * RES < 4;
    #define PULL(l, t) (prior && prior[l] >= 0 ? op->lam * fminf(op->cap, fmaxf(0, fabsf((float)((t) * RES) - prior[l]) - op->tol)) : 0)
    for (int s = 0; s < nS; s++) d[s] = fromTop ? (s <= Ks[0] ? 0 : -1e30f) : 0;
    if (!fromTop && prior) // where a listener who joined late would be
        for (int j = 0; j < nTok; j++) {
            int w = tw[j] < 0 ? -1 - tw[j] : tw[j];
            float p = prior[wordLine[w]], now = (float)(t0 * RES), late = p < 0 ? 0 : op->lam * fminf(op->cap, fmaxf(0, now - p - op->tol)), early = p < 0 ? 0 : op->lam * fminf(op->cap, fmaxf(0, p - now - op->tol));
            // still waiting for a line that should have come, or already in one that should not have
            d[Ks[j]] -= lineFirst[j] ? late + early : early;
            d[Bs[j]] -= lineFirst[j] ? late : early;
            if (Fs[j] >= 0) d[Fs[j]] -= late;
        }
    for (int t = 0; t < N; t++) {
        const float *p = lp + (long)(t0 + t) * CLS;
        float em[CLS + 3];
        int hd = heard[t0 + t];
        nH += hd;
        if (hd) {
            float mx = -1e30f, vw = 0;
            for (int c = 0; c < CLS; c++) { em[c] = fmaxf(p[c], op->floor_); if (c < 69 && p[c] > mx) mx = p[c]; if (VOWEL[c]) vw += expf(p[c]); }
            em[ANYVOWEL] = fmaxf(logf(vw + 1e-12f), op->floor_);
            em[CLS] = fmaxf(mx, op->floor_) - op->fill;
            em[CLS + 2] = em[BLANK] - op->slow;
        } else for (int c = 0; c < CLS + 3; c++) em[c] = 0;
        uint8_t *b = bp + (size_t)t * nS;
        for (int s = 0; s < nS; s++) {
            const St *q = &st[s];
            float best = t ? d[s] : d[s]; // staying
            int bi = 0;
            if (t) for (int k = 1; k < q->n; k++) {
                float v = d[q->p[k]] - q->c[k] + (hd ? q->b[k] : 0);
                if (q->line >= 0) v -= PULL(q->line, t0 + t);
                if (v > best) { best = v; bi = k; }
            }
            b[s] = bi;
            e[s] = best + em[q->emit < 0 ? CLS : q->emit];
        }
        float *x = d; d = e; e = x;
    }
    int bs = nS - 1;
    float best = -1e30f;
    int lastLine = wordLine[nW - 1];
    for (int j = 0; j < nTok; j++) {
        int w = tw[j] < 0 ? -1 - tw[j] : tw[j], done = j == nTok - 1;
        float left = whole ? op->endLine * (lastLine - wordLine[w] + (done ? 0 : 1)) : 0;
        if (!whole && prior && !done) left = 0;
        int c[3] = {Ks[j], Bs[j], Fs[j]};
        for (int k = 0; k < 3; k++) if (c[k] >= 0 && d[c[k]] - left > best) { best = d[c[k]] - left; bs = c[k]; }
    }
    float *cs = fa(nW), *pk = fa(nTok);
    int *cn = xalloc(sizeof(int) * nW);
    for (int j = 0; j < nTok; j++) pk[j] = -1e30f;
    for (int t = N - 1, s = bs; t >= 0; t--) {
        int j = st[s].tok;
        if (j >= 0 && tw[j] >= 0) {
            int w = tw[j];
            ws[w] = t0 + t;
            if (we[w] < 0) we[w] = t0 + t + 1;
            if (heard[t0 + t]) {
                const float *p = lp + (long)(t0 + t) * CLS;
                float v = tid[j] == ANYVOWEL ? 0 : p[tid[j]];
                if (tid[j] == ANYVOWEL) { for (int c = 0; c < CLS; c++) if (VOWEL[c]) v += expf(p[c]); v = logf(v + 1e-12f); }
                if (v > pk[j]) pk[j] = v;
            }
        }
        if (t) s = st[s].p[bp[(size_t)t * nS + s]];
    }
    for (int j = 0; j < nTok; j++) if (tw[j] >= 0 && pk[j] > -1e29f) { cs[tw[j]] += expf(pk[j]); }
    for (int j = 0; j < nTok; j++) if (tw[j] >= 0) cn[tw[j]]++;
    for (int w = 0; w < nW; w++) conf[w] = cn[w] ? cs[w] / cn[w] : 0;
    free(st); free(Bs); free(Ks); free(Fs); free(tid); free(tw); free(lineFirst); free(bp); free(d); free(e); free(cs); free(pk); free(cn);
    return best / nH;
}

// how long each word is really held: from its last sound on, for as long as the voice stays about as loud
static void ends(const float *loud, const uint8_t *heard, int T, const int *ws, int *we, int nW) {
    for (int w = 0, x; w < nW; w++) {
        if (ws[w] < 0) continue;
        for (x = w + 1; x < nW && ws[x] < 0;) x++;
        int stop = x < nW ? ws[x] : T, t = we[w], quiet = 0, last = t;
        float pk = 0;
        for (int i = ws[w]; i < t + 4 && i < stop; i++) pk = fmaxf(pk, loud[i]);
        for (; t < stop && t < ws[w] + 260 && heard[t] && quiet < 3; t++) if (loud[t] > pk * HELD) { quiet = 0; last = t + 1; } else quiet++;
        we[w] = last;
    }
}

static int cmpF(const void *a, const void *b) { float x = *(const float *)a, y = *(const float *)b; return (x > y) - (x < y); }
// where there is a voice after the last word that was found: the line that comes next has probably begun there
static void sungAfter(const float *loud, const uint8_t *heard, int T, const int *ws, const int *we, const float *cf, int nW) {
    int last = nW - 1, n = 0, end = T;
    float *pk = fa(nW);
    while (last >= 0 && (ws[last] < 0 || cf[last] < 0.1f)) last--;
    for (int w = 0; w <= last; w++) if (ws[w] >= 0 && cf[w] > 0.1f) { for (int t = ws[w]; t < we[w]; t++) pk[n] = fmaxf(pk[n], loud[t]); n++; }
    while (end > 0 && !heard[end - 1]) end--;
    if (n) {
        qsort(pk, n, sizeof(float), cmpF);
        float on = pk[n / 2] * 0.25f;
        for (int t = we[last], a = -1, quiet = 0; t <= end; t++) {
            int v = t < end && loud[t] > on;
            if (v) { if (a < 0) a = t; quiet = 0; }
            else if (a >= 0 && (++quiet > 4 || t == end)) { if (t - quiet - a > 2) printf("sung %.2f %.2f\n", a * RES, (t - quiet + 1) * RES); a = -1; quiet = 0; }
        }
    }
    free(pk);
}

// Line times that came with the lyrics are nearly always right up to one shift. This tries every shift on a short stretch of the song,
// with only the few lines that could be on then, so a handful of sung words is enough to find it.
#define SCANS 97
#define SCAN0 (-12.f)
#define SCAN1 0.25f
// (a word's sounds and the gap in front of it, in one row for the whole song)
typedef struct { int n, nW, nL; int *id[2], *first, *line, *start; const int *opt; } Row; // id[1]: every word backwards; start[w]: where word w's gap is
typedef struct { const Row *r; const float *em; const uint8_t *heard; int T0, T1; const float *prior; float score[2 * SCANS]; } Scan;
typedef struct { float mid, shift, margin, null_; int sounds, on; } Lock;
static Row rowOf(const int *ids, const int *at, const int *line, const int *opt, int nW, int nL) {
    int m = at[nW] + nW + 1, n = 0;
    Row r = {0, nW, nL, {xalloc(m * 4), xalloc(m * 4)}, xalloc(m * 4), xalloc(m * 4), xalloc((nW + 1) * 4), opt};
    for (int w = 0; w < nW; w++) {
        r.start[w] = n;
        r.line[n] = line[w]; r.id[0][n] = r.id[1][n] = 69; n++;
        for (int k = at[w]; k < at[w + 1]; k++, n++) { r.id[0][n] = ids[k]; r.id[1][n] = ids[at[w + 1] - 1 - (k - at[w])]; r.line[n] = line[w]; r.first[n] = k == at[w] && (!w || line[w] != line[w - 1]); }
    }
    r.start[nW] = r.n = n;
    return r;
}
static void rowFree(Row *r) { free(r->id[0]); free(r->id[1]); free(r->first); free(r->line); free(r->start); }
static float *emissions(const float *lp, int t0, int t1, float fill, float floor_) { // per frame: every sound, "not in the lyrics", "some vowel"
    float *e = fa((size_t)(t1 - t0) * (CLS + 2));
    for (int t = t0; t < t1; t++) {
        const float *p = lp + (long)t * CLS;
        float *o = e + (size_t)(t - t0) * (CLS + 2), mx = -1e30f, vw = 0;
        for (int c = 0; c < CLS; c++) { o[c] = fmaxf(p[c], floor_); if (c < 69 && p[c] > mx) mx = p[c]; if (VOWEL[c]) vw += expf(p[c]); }
        o[CLS] = fmaxf(mx, floor_) - fill;
        o[ANYVOWEL] = fmaxf(logf(vw + 1e-12f), floor_);
    }
    return e;
}
// what lineUp would answer for words w0 to w1 with these line times, without the path: a plain sweep, so it is quick
static float sweep(const Row *r, int back, const float *em, const uint8_t *heard, int T0, int T1, int w0, int w1, const float *pr, float lam, float tol, float cap, float skip, float bonus) {
    int j0 = r->start[w0] + 1, n = r->start[w1] - j0; // the first word has no gap in front
    const int *id = r->id[back] + j0, *first = r->first + j0, *ln = r->line + j0;
    size_t z = ((size_t)n + 24) & ~(size_t)7;
    float *buf = fa(z * 10 + 8), *k = buf + 8, *b = k + z, *f = b + z, *nk = f + z, *nb = nk + z, *nf = nb + z, *sm = nf + z, *fm = sm + z, *pull = fm + z, *ej = pull + z;
    int *fs = xalloc(sizeof(int) * (n + 1)), nF = 0, *ow = xalloc(sizeof(int) * (w1 - w0 + 1)), nO = 0;
    for (int j = 0; j < n; j++) {
        sm[j] = !j || (id[j] == id[j - 1] && id[j] != ANYVOWEL) ? -1e30f : 0;
        fm[j] = first[j] ? 0 : -1e30f;
        if (first[j]) fs[nF++] = j;
    }
    for (int w = w0; w < w1; w++) if (r->opt[w]) ow[nO++] = w;
    int top = T0 * RES < 4;
    float now = (float)(T0 * RES);
    for (int j = 0; j < n; j++) {
        if (top) { k[j] = b[j] = f[j] = j ? -1e30f : 0; continue; }
        float p = pr[ln[j]], late = p < 0 ? 0 : lam * fminf(cap, fmaxf(0, now - p - tol)), early = p < 0 ? 0 : lam * fminf(cap, fmaxf(0, p - now - tol));
        k[j] = -(first[j] ? late + early : early); b[j] = -(first[j] ? late : early); f[j] = first[j] ? -late : -1e30f;
    }
    k[-1] = nk[-1] = -1e30f;
    for (int t = T0; t < T1; t++) {
        int hd = heard[t];
        const float *e = em + (size_t)(t - T0) * (CLS + 2);
        float eb = hd ? e[BLANK] : 0, ef = hd ? e[CLS] : 0, bo = hd ? bonus : 0;
        if (hd) for (int j = 0; j < n; j++) ej[j] = e[id[j]]; else memset(ej, 0, n * 4);
        if (t == T0) { for (int j = 0; j < n; j++) { k[j] += ej[j]; b[j] += eb; f[j] += ef; } continue; }
        for (int q = 0; q < nF; q++) { float p = pr[ln[fs[q]]]; pull[fs[q]] = p < 0 ? 0 : lam * fminf(cap, fmaxf(0, fabsf((float)(t * RES) - p) - tol)); }
        #define MX(a, b) ((a) > (b) ? (a) : (b))
        for (int j = 0; j < n; j++) {
            float pk = k[j - 1], bf = MX(b[j], f[j]), en = pk + sm[j], in = MX(bf, en) + bo - pull[j], any = MX(bf, pk);
            nk[j] = MX(k[j], in) + ej[j];
            nb[j] = any + eb;
            nf[j] = any + ef + fm[j];
        }
        for (int q = 0; q < nO; q++) { // the way around a word that may be left out
            int w = ow[q], a = w == w0 ? 0 : r->start[w] - j0, c = r->start[w + 1] - j0, len = c - a;
            if (c >= n) continue;
            float from = (a ? k[a - 1] : b[0]) - skip, x = from + (hd ? bonus - bonus * len : 0) - pull[c] + ej[c], y = from - (hd ? bonus * len : 0) + eb;
            nk[c] = MX(nk[c], x); nb[c] = MX(nb[c], y);
        }
        float *x = k; k = nk; nk = x; x = b; b = nb; nb = x; x = f; f = nf; nf = x;
        k[-1] = nk[-1] = -1e30f;
    }
    float best = -1e30f;
    for (int j = 0; j < n; j++) { best = MX(best, k[j]); best = MX(best, b[j]); best = MX(best, f[j]); }
    free(buf); free(fs); free(ow);
    return best;
}
static void scanOne(void *v, int i) {
    Scan *q = v;
    const Row *r = q->r;
    float s = SCAN0 + i % SCANS * SCAN1, *pr = fa(r->nL), a = q->T0 * RES, b = q->T1 * RES;
    int w0 = -1, w1 = -1;
    for (int l = 0; l < r->nL; l++) pr[l] = q->prior[l] >= 0 ? fmaxf(0, q->prior[l] + s) : -1;
    for (int w = 0; w < r->nW; w++) {
        int l = r->line[r->start[w]];
        float next = l + 1 < r->nL ? pr[l + 1] : 1e9f;
        if (next < a - 0.5f || pr[l] > b + 0.3f) continue;
        if (w0 < 0) w0 = w;
        w1 = w + 1;
    }
    q->score[i] = w0 < 0 ? -1e9f : sweep(r, i >= SCANS, q->em, q->heard, q->T0, q->T1, w0, w1, pr, 60, 0.3f, 3, 3, 3) - fabsf(s);
    free(pr);
}
static Lock lockOn(Scan *q) {
    const Row *r = q->r;
    float a = q->T0 * RES, b = q->T1 * RES;
    Lock k = {(a + b) / 2, 0, 0, 0, 0, 0};
    int best = 0;
    parallel(2 * SCANS, scanOne, q);
    for (int i = 1; i < SCANS; i++) if (q->score[i] > q->score[best]) best = i;
    float top = q->score[best], far = -1e9f, non = -1e9f, sum = 0;
    int n = 0;
    for (int i = 0; i < SCANS; i++) {
        if (abs(i - best) * SCAN1 > 0.6f) far = fmaxf(far, q->score[i]);
        else if (q->score[i] > top - 1.5f) { sum += SCAN0 + i * SCAN1; n++; } // the middle of the shifts that do as well
        non = fmaxf(non, q->score[SCANS + i]); // the same with every word backwards
    }
    k.shift = sum / n; k.margin = top - far; k.null_ = top - non;
    // how much there was to go by
    for (int w = 0; w < r->nW; w++) { float p = q->prior[r->line[r->start[w]]], t = p + k.shift; if (p >= 0 && t > a - 0.5f && t < b - 1) k.sounds += r->start[w + 1] - r->start[w] - 1; }
    // (measured on songs timed by hand: right 99 times in 100, and much sooner than waiting for a wide margin. Lyrics that are far off need more, or a chorus is taken for the next one)
    int off_ = fabsf(k.shift) > 3;
    k.on = top > -1e8f && k.margin > (off_ ? 8 : 3) && k.null_ > 8 + 0.7f * k.sounds + (off_ ? 30 : 0);
    return k;
}


// ---------- 4. the tune: what the band does, for the note charts of Hit the Beat and for knowing a song again ----------
// One row every 256 samples (11.6 ms): how hard the kick, the snare, the hats, the bass and the lead come in, which note the bass and the
// lead are on, how loud it is, and how much changes at all. Kept per song in a small file as letters, 33 ('!') being nothing.
#define TH 256
#define TF 9
#define VF 5
#define ROWS (22050.0 / TH)
static int cmpFl(const void *a, const void *b) { float x = *(const float *)a, y = *(const float *)b; return (x > y) - (x < y); }
static float mid17(const float *x, int step) { // the middle one of 17
    float v[17];
    for (int i = 0; i < 17; i++) { float a = x[(i - 8) * step]; int j = i; if (i > 9) { if (a >= v[9]) continue; j = 9; } // only the lowest ten are kept in order
        for (; j > 0 && v[j - 1] > a; j--) v[j] = v[j - 1];
        v[j] = a; }
    return v[8];
}
typedef struct { const float *x; long n; int N, F; const float *win; Fft *f; float *mag; int bins; } Sft;
static void sftPair(void *v, int p) { // two frames at once, one as the real and one as the imaginary part
    Sft *s = v;
    int N = s->N;
    float *re = fa(N), *im = fa(N);
    for (int i = 0; i < N; i++) for (int c = 0; c < 2; c++) {
        long q = (long)(2 * p + c) * TH - N / 2 + i;
        (c ? im : re)[i] = q >= 0 && q < s->n && 2 * p + c < s->F ? s->x[q] * s->win[i] : 0;
    }
    fftRun(s->f, re, im, 0);
    for (int k = 0; k < s->bins; k++) {
        int q = (N - k) % N;
        float ar = re[k] + re[q], ai = im[k] - im[q], br = im[k] + im[q], bi = re[q] - re[k];
        s->mag[(size_t)2 * p * s->bins + k] = sqrtf(ar * ar + ai * ai);
        if (2 * p + 1 < s->F) s->mag[(size_t)(2 * p + 1) * s->bins + k] = sqrtf(br * br + bi * bi);
    }
    free(re); free(im);
}
static float *spectra(const float *x, long n, int N, int F, int bins) { // [F][bins], one frame centred on every TH samples
    float *win = fa(N), *m = fa((size_t)F * bins);
    for (int i = 0; i < N; i++) win[i] = (0.5f - 0.5f * cosf(2 * (float)M_PI * i / N)) / N;
    Fft f = fftNew(N);
    Sft s = {x, n, N, F, win, &f, m, bins};
    parallel((F + 1) / 2, sftPair, &s);
    free(win); free(f.c); free(f.s); free(f.rev);
    return m;
}
typedef struct { const float *m; float *h, *p; int F, B; } Hp;
static void hpRow(void *v, int t) { // what stays the same in time is a note, what is spread over the frequencies is a hit
    Hp *a = v;
    int B = a->B;
    const float *m = a->m + (size_t)t * B;
    float *pad = fa(B + 16), *col = fa(B);
    for (int k = 0; k < B + 16; k++) pad[k] = m[k < 8 ? 8 - k : k - 8 < B ? k - 8 : 2 * B - 2 - (k - 8)];
    for (int k = 0; k < B; k++) {
        float hv;
        if (t >= 8 && t + 8 < a->F) hv = mid17(m + k, B);
        else { float q[17]; for (int i = 0; i < 17; i++) { int z = t + i - 8; q[i] = a->m[(size_t)(z < 0 ? 0 : z >= a->F ? a->F - 1 : z) * B + k]; } hv = mid17(q + 8, 1); }
        float pv = mid17(pad + 8 + k, 1), w = (hv * hv) / (hv * hv + pv * pv + 1e-20f);
        a->h[(size_t)t * B + k] = m[k] * w;
        a->p[(size_t)t * B + k] = m[k] * (1 - w);
    }
    free(pad); free(col);
}
// how much a band gets louder within `lag` rows, in decibels, averaged over its parts. For notes: also look one part to the side, so that one
// that wobbles is not a new one, and leave out what every part does at once, which is a drum.
static void rise(const float *m, int F, int B, const int *lo, const int *hi, int nb, int lag, int note, float *ref, float *out) {
    float *b = fa((size_t)F * nb), *srt = fa(F > nb ? F : nb), *d = fa(nb);
    for (int t = 0; t < F; t++) for (int i = 0; i < nb; i++) { float e = 0; for (int k = lo[i]; k < hi[i]; k++) e += m[(size_t)t * B + k] * m[(size_t)t * B + k]; b[(size_t)t * nb + i] = sqrtf(e / (hi[i] - lo[i])); }
    float top = 0;
    for (int i = 0; i < nb; i++) {
        for (int t = 0; t < F; t++) srt[t] = b[(size_t)t * nb + i];
        qsort(srt, F, sizeof(float), cmpFl);
        ref[i] = fmaxf(srt[(int)(F * 0.95f)], ref[i] * 0.9f); // how loud this part gets in this song
        top = fmaxf(top, ref[i]);
    }
    int after = lag / 2 - 1, before = lag - after;
    for (int t = 0; t < F; t++) {
        const float *x = b + (size_t)(t + after < F ? t + after : F - 1) * nb, *y = b + (size_t)(t >= before ? t - before : 0) * nb;
        float s = 0, w = 0, all = 0;
        for (int i = 0; i < nb; i++) {
            float fl = 0.15f * ref[i] + 0.004f * top + 1e-7f, was = y[i];
            if (note) { if (i) was = fmaxf(was, y[i - 1]); if (i + 1 < nb) was = fmaxf(was, y[i + 1]); }
            d[i] = fmaxf(0, 20 * log10f((x[i] + fl) / (was + fl)));
        }
        if (note) { memcpy(srt, d, nb * sizeof(float)); qsort(srt, nb, sizeof(float), cmpFl); all = srt[nb / 2]; }
        for (int i = 0; i < nb; i++) { float g = 0.15f + ref[i] / (top + 1e-12f); s += fmaxf(0, d[i] - all) * g; w += g; }
        out[t] = s / w;
    }
    free(b); free(srt); free(d);
}
// the strongest note between two semitones (69 = 440 Hz): its own loudness plus that of its overtones
static void notes(const float *m, int F, int B, float binHz, int from, int to, int over, float *note, float *how) {
    for (int t = 0; t < F; t++) {
        const float *x = m + (size_t)t * B;
        float best = 0, sum = 0, at = 0;
        for (int s = from * 2; s <= to * 2; s++) { // half semitones, for in between tunings
            float f = 440 * powf(2, (s / 2.f - 69) / 12), v = 0, w = 1;
            for (int h = 1; h <= over; h++, w *= 0.75f) {
                float q = f * h / binHz;
                int k = (int)q;
                if (k + 2 >= B) break;
                float a = x[k] + (x[k + 1] - x[k]) * (q - k);
                v += w * sqrtf(a);
            }
            sum += v;
            if (v > best) { best = v; at = s / 2.f; }
        }
        note[t] = at; how[t] = best / (sum / ((to - from) * 2 + 1) + 1e-9f);
    }
}
static uint8_t letter(float v) { int q = (int)(v + 0.5f); return (uint8_t)(33 + (q < 0 ? 0 : q > 93 ? 93 : q)); }
typedef struct { float ref[96]; } TuneMem; // how loud each part of the sound gets in this song, carried from one stretch to the next
// x: both channels together at 22050; out [F][TF]
static void tuneRows(const float *x, long n, int F, TuneMem *mem, uint8_t *out) {
    int B = 513, B2 = 400, B3 = 420;
    float hz = 22050.f / 1024, *m = spectra(x, n, 1024, F, B), *h = fa((size_t)F * B), *p = fa((size_t)F * B), *lo = spectra(x, n, 4096, F, B2), *md = spectra(x, n, 2048, F, B3);
    Hp a = {m, h, p, F, B};
    parallel(F, hpRow, &a);
    #define BIN(f) ((int)((f) / hz + 0.5f))
    float *o[6], *nt = fa(F), *hw = fa(F), *nt2 = fa(F), *hw2 = fa(F);
    for (int i = 0; i < 6; i++) o[i] = fa(F);
    { int l[2] = {2, 4}, r[2] = {4, 6}; rise(m, F, B, l, r, 2, 2, 0, mem->ref, o[0]); }                                                          // kick: 43 to 130 Hz
    { int l[5] = {BIN(170), BIN(1200), BIN(2000), BIN(3000), BIN(4300)}, r[5] = {BIN(420), BIN(2000), BIN(3000), BIN(4300), BIN(6500)}; rise(p, F, B, l, r, 5, 2, 0, mem->ref + 4, o[1]); } // snare, claps
    { int l[2] = {BIN(7000), BIN(8800)}, r[2] = {BIN(8800), BIN(10800)}; rise(p, F, B, l, r, 2, 2, 0, mem->ref + 10, o[2]); }                       // hats, cymbals
    { int l[14], r[14]; for (int c = 0; c < 14; c++) { l[c] = 4 + c * (c < 8 ? 1 : 2) - (c < 8 ? 0 : 8); r[c] = l[c] + (c < 8 ? 1 : 2); } rise(md, F, B3, l, r, 14, 4, 1, mem->ref + 14, o[3]); } // bass notes: 43 to 260 Hz
    { int l[40], r[40], c = 0; float f = 260, z = 22050.f / 2048; for (; c < 40 && f < 4200; c++, f *= 1.0746f) { l[c] = (int)(f * 0.965f / z + 0.5f); r[c] = (int)(f * 1.036f / z + 0.5f); if (r[c] <= l[c]) r[c] = l[c] + 1; } rise(md, F, B3, l, r, c, 4, 1, mem->ref + 40, o[4]); } // tunes and chords
    { int l[12], r[12]; float f = 40; for (int c = 0; c < 12; c++, f *= 1.59f) { l[c] = BIN(f); r[c] = BIN(f * 1.59f); if (r[c] <= l[c]) r[c] = l[c] + 1; if (r[c] > B) r[c] = B; } rise(m, F, B, l, r, 12, 2, 0, mem->ref + 82, o[5]); } // everything
    notes(lo, F, B2, 22050.f / 4096, 28, 52, 3, nt, hw);
    notes(h, F, B, hz, 57, 88, 4, nt2, hw2);
    for (int t = 0; t < F; t++) {
        uint8_t *q = out + (size_t)t * TF;
        float e = 0;
        const float *z = m + (size_t)t * B;
        for (int k = 2; k < B; k++) e += z[k] * z[k];
        q[0] = letter(o[0][t] * 4); q[1] = letter(o[1][t] * 4); q[2] = letter(o[2][t] * 4); q[3] = letter(o[3][t] * 6); q[4] = letter(hw[t] > 1.25f ? nt[t] - 23 : 0);
        q[5] = letter(o[4][t] * 6); q[6] = letter(hw2[t] > 1.2f ? nt2[t] - 50 : 0); q[7] = letter(93 + 1.5f * 10 * log10f(e + 1e-9f)); q[8] = letter(o[5][t] * 6);
    }
    for (int i = 0; i < 6; i++) free(o[i]);
    free(m); free(h); free(p); free(lo); free(md); free(nt); free(hw); free(nt2); free(hw2);
}
// the voice alone: how hard it comes in, its note, how loud it is; then the lead of the band without the voice (see tuneRows)
static void voiceRows(const float *v, const float *x, long n, int F, TuneMem *mem, uint8_t *out) {
    int B = 480;
    float hz = 22050.f / 2048, *m = spectra(v, n, 2048, F, B), *s = spectra(v, n, 512, F, 257), *o = fa(F), *nt = fa(F), *hw = fa(F);
    { int l[14], r[14], c = 0; float f = 150, z = 22050.f / 512; for (; c < 14; c++, f *= 1.3f) { l[c] = (int)(f / z + 0.5f); r[c] = (int)(f * 1.3f / z + 0.5f); if (r[c] <= l[c]) r[c] = l[c] + 1; } rise(s, F, 257, l, r, 14, 2, 0, mem[0].ref, o); }
    notes(m, F, B, hz, 40, 81, 5, nt, hw);
    for (int t = 0; t < F; t++) {
        float e = 0;
        for (int k = 3; k < 200; k++) e += s[(size_t)t * 257 + k] * s[(size_t)t * 257 + k];
        out[t * VF] = letter(o[t] * 6); out[t * VF + 1] = letter(hw[t] > 1.3f ? nt[t] - 39 : 0); out[t * VF + 2] = letter(93 + 1.5f * 10 * log10f(e + 1e-9f));
    }
    float *y = fa(n);
    uint8_t *q = xalloc((size_t)F * TF);
    for (long i = 0; i < n; i++) y[i] = x[i] - v[i];
    tuneRows(y, n, F, mem + 1, q);
    for (int t = 0; t < F; t++) { out[t * VF + 3] = q[t * TF + 5]; out[t * VF + 4] = q[t * TF + 6]; }
    free(y); free(q);
    free(m); free(s); free(o); free(nt); free(hw);
}

// what is known of a song's tune so far, on disk
typedef struct { int n, w; TuneMem mem[2]; uint8_t *heard, *row; } Tune;
static Tune tuneLoad(const char *path, double dur, int w) {
    Tune t = {(int)(dur * ROWS) + 200, w, {{{0}}, {{0}}}, 0, 0};
    t.heard = xalloc(t.n); t.row = xalloc((size_t)t.n * w);
    memset(t.row, 33, (size_t)t.n * w);
    FILE *f = fopen(path, "rb");
    int32_t h[2];
    if (!f) return t;
    // (the same song can come with a slightly different length another day)
    if (fread(h, 4, 2, f) == 2 && h[1] == w && h[0] > 0 && h[0] < 200000 && abs(h[0] - t.n) < 200) {
        int n = h[0] < t.n ? h[0] : t.n;
        uint8_t *a = xalloc(h[0]), *b = xalloc((size_t)h[0] * w);
        if (fread(t.mem, sizeof t.mem, 1, f) == 1 && fread(a, 1, h[0], f) == (size_t)h[0] && fread(b, w, h[0], f) == (size_t)h[0]) { memcpy(t.heard, a, n); memcpy(t.row, b, (size_t)n * w); }
        free(a); free(b);
    }
    fclose(f);
    return t;
}
static void tuneSave(const char *path, const Tune *t) {
    char tmp[1100];
    snprintf(tmp, sizeof tmp, "%s.%d", path, (int)getpid());
    FILE *f = fopen(tmp, "wb");
    if (!f) return;
    int32_t h[2] = {t->n, t->w};
    int ok = fwrite(h, 4, 2, f) == 2 && fwrite(t->mem, sizeof t->mem, 1, f) == 1 && fwrite(t->heard, 1, t->n, f) == (size_t)t->n && fwrite(t->row, t->w, t->n, f) == (size_t)t->n;
    if (fclose(f) || !ok || replaceFile(tmp, path)) unlink(tmp);
}
static void tuneAdd(Tune *t, const uint8_t *row, int at, int n) {
    for (int k = 0; k < n; k++) {
        int i = at + k;
        if (i < 0 || i >= t->n || ((k < 10 || k >= n - 10) && t->heard[i])) continue; // the edges are heard less well
        memcpy(t->row + (size_t)i * t->w, row + (size_t)k * t->w, t->w);
        t->heard[i] = 1;
    }
}
// Slides a stretch of new rows over what is known: by how many rows (and how surely) does it sit off? The player says where a song is only
// to a tenth of a second or so, and the notes have to be exact.
#define SLIDE 130
static float tuneMatch(const Tune *t, const uint8_t *row, int at, int n, float *sure, float *other) {
    static const int col[6] = {0, 1, 2, 3, 5, 8};
    float c[2 * SLIDE + 1];
    int best = 0, top = -1;
    *sure = *other = 0;
    for (int d = -SLIDE; d <= SLIDE; d++) {
        double xy = 0, xx = 0, yy = 0, mx[6] = {0}, my[6] = {0};
        int m = 0;
        for (int k = 10; k < n - 10; k++) { int i = at + k + d; if (i < 0 || i >= t->n || !t->heard[i]) continue; m++; for (int q = 0; q < 6; q++) { mx[q] += row[k * TF + col[q]]; my[q] += t->row[(size_t)i * TF + col[q]]; } }
        c[d + SLIDE] = -1;
        if (m < 150 || m < (n - 20) * 0.6) continue;
        for (int k = 10; k < n - 10; k++) { int i = at + k + d; if (i < 0 || i >= t->n || !t->heard[i]) continue; for (int q = 0; q < 6; q++) { double x = row[k * TF + col[q]] - mx[q] / m, y = t->row[(size_t)i * TF + col[q]] - my[q] / m; xy += x * y; xx += x * x; yy += y * y; } }
        c[d + SLIDE] = (float)(xy / sqrt(xx * yy + 1e-9));
        if (top < 0 || c[d + SLIDE] > c[best]) { best = d + SLIDE; top = 1; }
    }
    if (top < 0) return 0;
    *sure = c[best];
    for (int d = 0; d <= 2 * SLIDE; d++) if (abs(d - best) > 4 && c[d] > *other) *other = c[d];
    float a = best ? c[best - 1] : -1, b = best < 2 * SLIDE ? c[best + 1] : -1, z = a > -1 && b > -1 ? (a - b) / (2 * (a - 2 * c[best] + b) - 1e-9f) : 0;
    return best - SLIDE + z;
}

#ifndef RECENTRE
#define RECENTRE 1
#define TOL2 0.5f
#endif
#ifndef LIB
// The job file, one thing per line:
//   pcm <file> <rate> <channels>        16-bit sound that was heard; deleted once read
//   seg <first frame> <end frame> <second of the song it starts at>
//   cache <file>                        what has already been worked out for this song
//   dur <seconds>    timed <0 or 1>     are the line times real (1) or a rough guess (0)
//   line <seconds>                      a new line of the lyrics and when it should start
//   w <0 or 1> <sounds...>              a word; 1 = may be left out
//   tune <file>    tfrom <second>       keep what the band does in this file, and answer with it from this second on
//   voice <file>                        the same for the voice (only where the voice is isolated)
// The answer: "info <proof that these are the words> <sureness> <words found> <shift> <share of lines that agree with it> <seconds heard> <of those, known from before>", then
// for lyrics with times "lock <stretches that are sure of their shift> <stretches looked at> <is the newest one sure> <its shift> <margin over other
// shifts> <margin over nonsense> <sounds it had to go by> <stretches that agree on one shift>" and, if any was sure, "l <line> <where that puts it>" for each line, and
// "w <word> <start> <end> <sureness>" for each word that was found (for lyrics without times also "sung <from> <to>": a voice after the last one). For the tune: "fix <seconds> <sureness> <next best>" when the stretch was
// heard before and sits that much later there, then "t <row> <letters>" and "v <row> <letters>" for each unbroken stretch that is known.
int main(int argc, char **argv) {
    if (argc < 3) { fprintf(stderr, "usage: lyricsync model job\n"); return 1; }
    plainOut();
    long cores = cpus();
    NT = cores >= 12 ? 6 : cores >= 4 ? (int)cores / 2 : 2;
    if (getenv("LS_THREADS")) NT = atoi(getenv("LS_THREADS"));
    FILE *f = fopen(argv[2], "r");
    if (!f) { fprintf(stderr, "cannot read the job\n"); return 1; }
    char *ln = 0, pcm[1024] = "", cache[1024] = "", tune[1024] = "", voice[1024] = "";
    size_t cap = 0;
    double tfrom = -1, rate = 48000, dur = 0, (*seg)[3] = xalloc(sizeof(double[3]) * 4096);
    int ch = 2, timed = 0, nSeg = 0, nL = 0, nW = 0, nI = 0, mL = 256, mW = 1024, mI = 8192;
    float *prior = malloc(sizeof(float) * mL);
    int *line = malloc(sizeof(int) * mW), *opt = malloc(sizeof(int) * mW), *at = malloc(sizeof(int) * (mW + 1)), *ids = malloc(sizeof(int) * mI);
    while (nextLine(&ln, &cap, f) > 0) {
        if (sscanf(ln, "pcm %1023s %lf %d", pcm, &rate, &ch) == 3 || sscanf(ln, "cache %1023s", cache) == 1 || sscanf(ln, "dur %lf", &dur) == 1 || sscanf(ln, "timed %d", &timed) == 1 || sscanf(ln, "tune %1023s", tune) == 1 || sscanf(ln, "voice %1023s", voice) == 1 || sscanf(ln, "tfrom %lf", &tfrom) == 1) continue;
        double a, b, c;
        if (sscanf(ln, "seg %lf %lf %lf", &a, &b, &c) == 3) { if (nSeg < 4096) { seg[nSeg][0] = a; seg[nSeg][1] = b; seg[nSeg++][2] = c; } continue; }
        if (sscanf(ln, "line %lf", &a) == 1) {
            if (nL == mL) prior = realloc(prior, sizeof(float) * (mL *= 2));
            prior[nL++] = (float)a;
            continue;
        }
        if (ln[0] == 'w' && nL) {
            if (nW == mW) { mW *= 2; line = realloc(line, sizeof(int) * mW); opt = realloc(opt, sizeof(int) * mW); at = realloc(at, sizeof(int) * (mW + 1)); }
            char *p = ln + 1, *q;
            line[nW] = nL - 1; opt[nW] = (int)strtol(p, &q, 10); at[nW] = nI;
            for (p = q;; p = q) {
                long v = strtol(p, &q, 10);
                if (q == p) break;
                if (nI == mI) ids = realloc(ids, sizeof(int) * (mI *= 2));
                if ((v >= 0 && v < CLS) || v == ANYVOWEL) ids[nI++] = (int)v;
            }
            if (nI > at[nW]) nW++;
        }
    }
    fclose(f); free(ln);
    if ((!nW && !tune[0] && !voice[0]) || dur < 5 || dur > 1500 || ch < 1 || ch > 8 || rate < 8000 || rate > 400000) { fprintf(stderr, "nothing to line up\n"); return 1; }
    at[nW] = nI;

    int neural = nW || voice[0]; // the slow part: isolating the voice
    Tune tu = {0}, vo = {0};
    if (tune[0]) tu = tuneLoad(tune, dur, TF);
    if (voice[0]) vo = tuneLoad(voice, dur, VF);
    int T = (int)(dur / RES) + 90;
    float *lp = fa((size_t)T * CLS);
    float *loud = fa(T), clear_[PITCH] = {0}, sung_[PITCH] = {0};
    uint8_t *heard = xalloc(T), *kept = xalloc((size_t)PITCH * T * CLS); // what was heard at every pitch, -log chance in steps of 0.1
    const int32_t KIND = 0x4c533302;
    if (cache[0] && (f = fopen(cache, "rb"))) {
        int32_t n[2] = {0, 0};
        if (fread(n, 4, 2, f) != 2 || n[0] != KIND || n[1] != T || fread(heard, 1, T, f) != (size_t)T || fread(loud, 4, T, f) != (size_t)T || fread(clear_, 4, PITCH, f) != PITCH || fread(sung_, 4, PITCH, f) != PITCH || fread(kept, (size_t)T * CLS, PITCH, f) != PITCH) { memset(heard, 0, T); memset(clear_, 0, sizeof clear_); memset(sung_, 0, sizeof sung_); }
        fclose(f);
    }
    int had = 0;
    for (int t = 0; t < T; t++) had += heard[t];
    if (pcm[0] && nSeg) {
        f = fopen(pcm, "rb");
        if (!f) { fprintf(stderr, "cannot read the sound\n"); return 1; }
        fseek(f, 0, SEEK_END);
        long n = ftell(f) / 2 / ch;
        rewind(f);
        int16_t *x = xalloc((size_t)n * 2 * ch + 2);
        n = (long)(fread(x, 2 * ch, n, f));
        fclose(f);
        unlink(pcm);
        if (neural) loadModel(argv[1]);
        for (int s = 0; s < nSeg; s++) {
            long a = (long)seg[s][0], b = (long)seg[s][1];
            double t0 = seg[s][2];
            if (t0 < 0) { a += (long)(-t0 * rate); t0 = 0; }
            if (b > n) b = n;
            if (a < 0 || b - a < rate * 2) continue;
            int i0 = (int)ceil(t0 / RES);
            double skip = (i0 * RES - t0) * rate;
            long m, k;
            float *L = resample(x + a * ch, b - a, ch, 0, rate, skip, &m), *R = ch > 1 ? resample(x + a * ch, b - a, ch, 1, rate, skip, &m) : L;
            // the same loudness whatever the player's volume is set to
            double e = 0;
            for (k = 0; k < m; k++) e += L[k] * L[k] + R[k] * R[k];
            e = sqrt(e / (2.0 * m + 1));
            if (e < 1e-5) { if (R != L) free(R); free(L); continue; }
            float g = (float)(0.2 / e);
            for (k = 0; k < m; k++) L[k] *= g;
            if (R != L) for (k = 0; k < m; k++) R[k] *= g;
            if (tune[0]) {
                int F = (int)(m / TH);
                float *mix = fa(m), sureT, other;
                uint8_t *row = xalloc((size_t)F * TF);
                for (k = 0; k < m; k++) mix[k] = (L[k] + R[k]) / 2;
                TuneMem mem = tu.mem[0];
                tuneRows(mix, m, F, &tu.mem[0], row);
                float d = tuneMatch(&tu, row, i0 * 3, F, &sureT, &other);
                if (sureT > 0) printf("fix %.4f %.3f %.3f %.2f\n", d / ROWS, sureT, other, t0);
                if (sureT > 0.6f && sureT - other > 0.06f && fabsf(d) > 0.15f) { // heard before: put it exactly where it was
                    double at = i0 * 3 + d, first = ceil(at);
                    long sk = (long)((first - at) * TH + 0.5);
                    if (first < 0) { sk += (long)(-first * TH); first = 0; }
                    F = (int)((m - sk) / TH);
                    if (F > 30) { tu.mem[0] = mem; memset(row, 33, (size_t)F * TF); tuneRows(mix + sk, m - sk, F, &tu.mem[0], row); tuneAdd(&tu, row, (int)first, F); }
                } else tuneAdd(&tu, row, i0 * 3, F);
                free(mix); free(row);
            }
            if (!neural) { if (R != L) free(R); free(L); continue; }
            float *v = vocals(L, R, m), *p = nW ? sounds(v, m, &k) : 0, *at_[PITCH] = {0};
            if (nW) {
                for (long z = 0; z < k * CLS; z++) p[z] = expf(p[z]);
                at_[0] = p;
                for (int q = 0; q < PITCH; q++) {
                    // (the outer pitches only when the voice already leans that way)
                    if (q > 2 && clear_[q - 2] * (sung_[0] + 1) < 1.15f * clear_[0] * (sung_[q - 2] + 1)) { clear_[q] = clear_[q - 2] * 0.9f; sung_[q] = sung_[q - 2]; continue; }
                    if (q) at_[q] = soundsAt(v, m, PIT[q], k);
                    clearness(at_[q], k, &clear_[q], &sung_[q]);
                }
            }
            if (voice[0]) {
                int F = (int)(m / TH);
                float *mix = fa(m);
                uint8_t *row = xalloc((size_t)F * VF);
                for (long z = 0; z < m; z++) mix[z] = (L[z] + R[z]) / 2;
                voiceRows(v, mix, m, F, vo.mem, row);
                tuneAdd(&vo, row, i0 * 3, F);
                free(mix); free(row);
            }
            if (!nW) { if (R != L) free(R); free(L); free(v); continue; }
            for (long t = 0; t < k; t++) {
                long i = i0 + t;
                if (i >= T || ((t < 12 || t >= k - 12) && heard[i])) continue; // the edges are heard less well
                for (int q = 0; q < PITCH; q++) {
                    const float *r = (at_[q] ? at_[q] : at_[q - 2]) + t * CLS;
                    uint8_t *o_ = kept + ((size_t)q * T + i) * CLS;
                    for (int c = 0; c < CLS; c++) { float x_ = -10 * logf(r[c] + 1e-11f); o_[c] = x_ > 255 ? 255 : (uint8_t)(x_ < 0 ? 0 : x_ + 0.5f); }
                }
                heard[i] = 1;
                double q = 0;
                for (long z = t * 768; z < (t + 1) * 768 && z < m; z++) q += v[z] * v[z];
                loud[i] = (float)sqrt(q / 768);
            }
            if (R != L) free(R);
            free(L); free(v);
            for (int q = 0; q < PITCH; q++) free(at_[q]);
        }
        free(x);
        if (tune[0]) tuneSave(tune, &tu);
        if (voice[0]) tuneSave(voice, &vo);
        if (nW && cache[0] && (f = fopen(cache, "wb"))) {
            int32_t h[2] = {KIND, T};
            fwrite(h, 4, 2, f); fwrite(heard, 1, T, f); fwrite(loud, 4, T, f); fwrite(clear_, 4, PITCH, f); fwrite(sung_, 4, PITCH, f); fwrite(kept, (size_t)T * CLS, PITCH, f);
            fclose(f);
        }
    }

    if (tfrom >= 0) for (int k = 0; k < 2; k++) {
        Tune *t = k ? &vo : &tu;
        for (int a = (int)(tfrom * ROWS), b; a < t->n; a = b + 1) {
            for (b = a; b < t->n && t->heard[b];) b++;
            if (b - a < 20) continue;
            printf("%c %d ", k ? 'v' : 't', a);
            fwrite(t->row + (size_t)a * t->w, t->w, b - a, stdout);
            putchar('\n');
        }
    }
    if (!nW) return 0;
    int *ws = xalloc(sizeof(int) * nW), *we = xalloc(sizeof(int) * nW), n = 0, got = 0, sec = 0;
    float *cf = fa(nW), *df = fa(nL), sure = 0, shift = 0, agree = 0;
    Opt o = {1.5f, 3, -24, 6, 3, 0.3f, 8, 12, timed ? 0 : 0.03f};
    for (int t = 0; t < T; t++) sec += heard[t];
    int whole = sec * RES > dur - 12;
    // which pitches are worth a try: those at which the voice is about as clear as at the best one
    float *P_[PITCH] = {0}, most_ = 0, share[PITCH];
    for (int q = 0; q < PITCH; q++) { share[q] = (clear_[q] + 0.5f) / (sung_[q] + 5); most_ = fmaxf(most_, share[q]); }
    // (without line times every one of them costs a lot of time, so there it has to be clearer than the voice as it is)
    for (int q = 0; q < PITCH; q++) if (!q || share[q] > (timed ? 0.72f * most_ : fmaxf(1.08f * share[0], 0.97f * most_))) {
        P_[q] = fa((size_t)T * CLS);
        for (long z = 0; z < (long)T * CLS; z++) P_[q][z] = kept[(size_t)q * T * CLS + z] * -0.1f;
        if (timed) forgive(P_[q], T);
    }
    free(kept);
    memcpy(lp, P_[0], sizeof(float) * T * CLS);
    // (with line times it is chosen for every stretch of the song further down, by which one makes the most sense of the words)
    int first = 0, end = T, W = (int)(24 / RES), H = (int)(12 / RES), nK = 0;
    while (first < T && !heard[first]) first++;
    while (end > first && !heard[end - 1]) end--;
    int most = (end - first) / H + 2, nLock = 0, nLook = 0, nSame = 0;
    Lock *lk = xalloc(sizeof(Lock) * most), last = {0};
    Row row = rowOf(ids, at, line, opt, nW, nL);
    if (timed && end > first) {
        // the first 24 seconds, then on in steps of 12: each stretch says by how much its lines are off
        float *em[PITCH] = {0}, *near_ = fa(T);
        for (int q = 0; q < PITCH; q++) if (P_[q]) em[q] = emissions(P_[q], first, end, 1.5f, -24);
        for (int e = end; e > first && nK < most; e -= H) { // from the end back, so the newest sound is always looked at as a whole
            int b = e - W < first ? first : e - W, nh = 0, bq = 0;
            if (e < end && e - b < H) break;
            while (b < e && !heard[b]) b++;
            for (int t = b; t < e; t++) nh += heard[t];
            if (nh * RES < 2.5) continue;
            float bn = -1e30f;
            for (int q = 0; q < PITCH; q++) if (P_[q]) {
                Scan sc = {&row, em[q] + (size_t)(b - first) * (CLS + 2), heard, b, e, prior, {0}};
                Lock k = lockOn(&sc);
                float v = k.null_ + (q ? 0 : 5);
                if (v > bn) { bn = v; bq = q; lk[nK] = k; }
            }
            for (int t = b; t < e; t++) { // (stretches overlap: the one whose middle is nearer has the say)
                float nr = 1e4f - fabsf(t - (b + e) / 2.f);
                if (nr > near_[t]) { near_[t] = nr; memcpy(lp + (long)t * CLS, P_[bq] + (long)t * CLS, sizeof(float) * CLS); }
            }
            if (e == end) last = lk[nK];
            if (lk[nK].sounds > 12) nLook++;
            nLock += lk[nK].on;
            nK++;
        }
        for (int q = 0; q < PITCH; q++) free(em[q]);
        free(near_);
    }
    float sureness = -1e30f;
    int *rid = xalloc(sizeof(int) * (nI + 1)), *id2 = xalloc(sizeof(int) * (nI + 1)), *rat = xalloc(sizeof(int) * (nW + 1)), *rl = xalloc(sizeof(int) * nW), *rs = xalloc(sizeof(int) * nW), *re = xalloc(sizeof(int) * nW), *ro = xalloc(sizeof(int) * nW);
    int *ws_ = xalloc(sizeof(int) * nW), *we_ = xalloc(sizeof(int) * nW);
    float *rc = fa(nW), *cf_ = fa(nW);
    // Are these really the words of this song? Nonsense made of the same sounds must fit much worse: every word backwards, and the
    // whole song backwards. How much worse grows with the root of the time heard, so that is taken out.
    for (int w = 0; w < nW; w++) for (int k = at[w]; k < at[w + 1]; k++) rid[k] = ids[at[w + 1] - 1 - (k - at[w])];
    for (int w = 0, k = 0; w < nW; w++) {
        int v = nW - 1 - w;
        rat[w] = k; rl[w] = nL - 1 - line[v]; ro[w] = opt[v];
        for (int q = at[v]; q < at[v + 1]; q++) id2[k++] = ids[q];
        rat[w + 1] = k;
    }
    for (int q = 0, bq = 0; q < PITCH; q++) { // (without line times the whole song has one pitch: the one at which its words are the surest)
        if (q && (timed || !P_[q])) continue;
        const float *x = timed ? lp : P_[q];
        float a = lineUp(x, heard, T, ids, at, line, opt, nW, prior, whole, &o, rs, re, rc), b = lineUp(x, heard, T, rid, at, line, opt, nW, prior, whole, &o, ws, we, cf);
        b = fmaxf(b, lineUp(x, heard, T, id2, rat, rl, ro, nW, prior, whole, &o, ws, we, cf));
        float v = (a - b) * sqrtf((float)sec);
        if (v > sureness + (bq == 0 && q ? 0.3f : 0)) {
            sureness = v; bq = q;
            if (!timed) { memcpy(lp, P_[q], sizeof(float) * T * CLS); }
            memcpy(ws_, rs, sizeof(int) * nW); memcpy(we_, re, sizeof(int) * nW); memcpy(cf_, rc, sizeof(float) * nW);
        }
    }
    for (int q = 0; q < PITCH; q++) free(P_[q]);
    memcpy(ws, ws_, sizeof(int) * nW); memcpy(we, we_, sizeof(int) * nW); memcpy(cf, cf_, sizeof(float) * nW);

    if (timed) {
        // the shift of each line is that of the nearest stretch that is sure of itself; one that stands alone against its neighbours is not
        int m = 0;
        for (int i = nK - 1; i >= 0; i--) if (lk[i].on) {
            int same = 0, not = 0;
            for (int j = 0; j < nK; j++) if (j != i && lk[j].on) { if (fabsf(lk[j].shift - lk[i].shift) < 0.8f) same++; else if (abs(j - i) < 4) not++; }
            lk[i].on = same || !not ? 2 : 1;
        }
        for (int i = 0; i < nK; i++) { int c = 0; for (int j = 0; j < nK; j++) c += lk[i].on && lk[j].on && fabsf(lk[j].shift - lk[i].shift) < 0.5f; if (c > nSame) nSame = c; }
        for (int l = 0; l < nL && nLock; l++) {
            float best = 1e9f, sh = 0;
            for (int i = 0; i < nK; i++) if (lk[i].on == 2) { float d = fabsf(prior[l] + lk[i].shift - lk[i].mid); if (d < best) { best = d; sh = lk[i].shift; } }
            if (best < 1e9f && prior[l] >= 0) { prior[l] = fmaxf(0, prior[l] + sh); m++; }
        }
        for (int w = 0, e; w < nW; w = e) {
            float q = 0;
            for (e = w; e < nW && line[e] == line[w]; e++) q += cf[e];
            if (ws[w] >= 0 && q / (e - w) > 0.12f) df[n++] = (float)(ws[w] * RES) - prior[line[w]];
        }
        if (n >= 2 || m) {
            int c = 0;
            if (n) qsort(df, n, sizeof(float), cmpF);
            shift = m ? 0 : df[n / 2];
            for (int i = 0; i < n; i++) c += fabsf(df[i] - shift) < 0.8f;
            agree = n ? (float)c / n : 0;
            if (m || agree >= 0.55f) {
                for (int l = 0; l < nL; l++) if (prior[l] >= 0) prior[l] = fmaxf(0, prior[l] + shift);
                o.lam = 6; o.tol = 0.7f;
                lineUp(lp, heard, T, ids, at, line, opt, nW, prior, whole, &o, ws, we, cf);
                if (m && RECENTRE) { // the stretches are only sure to a quarter of a second: let the lines near each one say the rest
                    float *dl = fa(nL), *near_ = fa(nL);
                    for (int l = 0; l < nL; l++) dl[l] = 1e9f;
                    for (int w = 0, e; w < nW; w = e) {
                        float q = 0;
                        for (e = w; e < nW && line[e] == line[w]; e++) q += cf[e];
                        if (ws[w] >= 0 && q / (e - w) > 0.2f && prior[line[w]] >= 0) { float d = (float)(ws[w] * RES) - prior[line[w]]; if (fabsf(d) < 1) dl[line[w]] = d; }
                    }
                    float *np = fa(nL);
                    for (int l = 0; l < nL; l++) {
                        int c = 0;
                        for (int k = l - 6 < 0 ? 0 : l - 6; k <= l + 6 && k < nL; k++) if (dl[k] < 1e8f) near_[c++] = dl[k];
                        if (c) qsort(near_, c, sizeof(float), cmpF);
                        np[l] = prior[l] >= 0 && c > 2 ? fmaxf(0, prior[l] + near_[c / 2]) : prior[l];
                    }
                    memcpy(prior, np, nL * sizeof(float));
                    free(np); free(dl); free(near_);
                    o.tol = TOL2;
                    lineUp(lp, heard, T, ids, at, line, opt, nW, prior, whole, &o, ws, we, cf);
                }
            }
            if (m) shift = last.on ? last.shift : 0;
        }
    }
    rowFree(&row); free(lk);
    ends(loud, heard, T, ws, we, nW);
    for (int w = 0; w < nW; w++) if (ws[w] >= 0 && cf[w] > 0.01f) { got++; sure += cf[w]; }
    printf("info %.2f %.3f %d %.3f %.2f %.1f %.1f\n", sureness, got ? sure / got : 0, got, shift, agree, sec * RES, had * RES);
    if (timed) printf("lock %d %d %d %.3f %.1f %.1f %d %d\n", nLock, nLook, last.on, last.shift, last.margin, last.null_, last.sounds, nSame);
    if (timed && nLock) for (int l = 0; l < nL; l++) printf("l %d %.3f\n", l, prior[l]);
    for (int w = 0; w < nW; w++) if (ws[w] >= 0) printf("w %d %.3f %.3f %.2f\n", w, ws[w] * RES, we[w] * RES, cf[w]);
    if (!timed && got) sungAfter(loud, heard, T, ws, we, cf, nW);
    return 0;
}
#else
// out: mid, shift, margin, null, sounds, on
void lockTest(const float *lp, const uint8_t *heard, int T, const int *ids, const int *rid, const int *at, const int *line, const int *opt, int nW, const float *prior, int nL, float *out, float *score) {
    int t0 = 0, t1 = T;
    (void)rid;
    while (t0 < T && !heard[t0]) t0++;
    while (t1 > t0 && !heard[t1 - 1]) t1--;
    Row r = rowOf(ids, at, line, opt, nW, nL);
    float *em = emissions(lp, t0, t1, 1.5f, -24);
    Scan q = {&r, em, heard, t0, t1, prior, {0}};
    Lock k = lockOn(&q);
    out[0] = k.mid; out[1] = k.shift; out[2] = k.margin; out[3] = k.null_; out[4] = k.sounds; out[5] = k.on;
    memcpy(score, q.score, sizeof q.score);
    free(em); rowFree(&r);
}
void tuneTest(const float *x, long n, int F, uint8_t *out, float *ref) { TuneMem m; memcpy(m.ref, ref, sizeof m.ref); tuneRows(x, n, F, &m, out); memcpy(ref, m.ref, sizeof m.ref); }
// for the tests: one call from sound to chances
float *hear(const char *model, const int16_t *x, long n, int ch, double rate, int threads, long *T) {
    if (!nT) loadModel(model);
    NT = threads;
    long m;
    float *L = resample(x, n, ch, 0, rate, 0, &m), *R = ch > 1 ? resample(x, n, ch, 1, rate, 0, &m) : L;
    float *v = vocals(L, R, m), *p = sounds(v, m, T);
    if (R != L) free(R);
    free(L); free(v);
    return p;
}
#endif
