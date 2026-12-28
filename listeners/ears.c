// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// ears: names what is playing. Instruments, kinds of music and moods, one answer for every second of a song.
// The network is YAMNet (Google, Apache License 2.0), a small MobileNet that learned the names of sounds from two million recordings.
// Everything runs on this computer. Usage: ears <model file> <job file>
//
// The job file, one thing per line:
//   pcm <file> <rate> <channels>                    16-bit sound that was heard
//   seg <first frame> <end frame> <second of the song it starts at>
//   dur <seconds>                                   how long the song is
//   band <file>     tfrom <second>                  keep the answers in this file, and tell those from this second on
//   dump <file>                                     what the network makes of every second, for teaching the last layer
// The answer: "b <second> <letters>", one letter for every name in the model's list: '!' is no, '~' is yes, in between in steps of 0.15 (log odds).
#include <math.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#ifdef _WIN32
#include <fcntl.h>
#include <io.h>
#endif

#define BANDS 64
#define FRAMES 96
#define WIN 400
#define HOP 160
#define FFTN 512
#define LEN 15600 // samples at 16000 per answer

typedef struct { int kind, n, a, b, stride; float *w, *bias; } Layer;
static Layer *net;
static int nNet, nNames;
// a small layer of its own behind the network: from what the network has made of the sound to who is playing
static int nHead, headIn;
static float *head, *headBias;

static void *get(size_t n) {
  void *p = calloc(1, n ? n : 1);
  if (!p) { fprintf(stderr, "out of memory\n"); exit(3); }
  return p;
}

static void load(const char *path) {
  FILE *f = fopen(path, "rb");
  if (!f) { fprintf(stderr, "cannot read %s\n", path); exit(2); }
  fseek(f, 0, SEEK_END);
  long n = ftell(f);
  fseek(f, 0, SEEK_SET);
  uint8_t *d = get((size_t)n), *p = d;
  if (fread(d, 1, (size_t)n, f) != (size_t)n || memcmp(d, "EARS1\n", 6)) { fprintf(stderr, "not a model file\n"); exit(2); }
  fclose(f);
  p += 6;
  int32_t h[5];
  memcpy(h, p, 4), p += 4;
  nNet = h[0];
  net = get(sizeof(Layer) * (size_t)nNet);
  for (int i = 0; i < nNet; i++) {
    memcpy(h, p, 20), p += 20;
    Layer *l = &net[i];
    l->kind = h[0], l->n = h[1], l->a = h[2], l->b = h[3], l->stride = h[4];
    size_t per = (size_t)l->a * (size_t)l->b;
    const uint8_t *scale = p;
    p += 4 * l->n;
    l->bias = get(sizeof(float) * (size_t)l->n);
    memcpy(l->bias, p, sizeof(float) * (size_t)l->n), p += 4 * l->n;
    l->w = get(sizeof(float) * per * (size_t)l->n);
    for (int o = 0; o < l->n; o++) {
      float s;
      memcpy(&s, scale + 4 * o, 4);
      for (size_t k = 0; k < per; k++, p++) {
        float v = (float)*(const int8_t *)p * s;
        // products run over the inputs, so all weights of one input lie side by side
        if (l->kind >= 2) l->w[k * (size_t)l->n + (size_t)o] = v;
        else l->w[(size_t)o * per + k] = v;
      }
    }
    nNames = l->n;
  }
  if (p + 14 <= d + n && !memcmp(p, "HEAD1\n", 6)) {
    memcpy(h, p + 6, 8), p += 14;
    headIn = h[0], nHead = h[1];
    head = get(sizeof(float) * (size_t)headIn * (size_t)nHead);
    headBias = get(sizeof(float) * (size_t)nHead);
    const uint8_t *scale = p;
    p += 4 * nHead;
    memcpy(headBias, p, sizeof(float) * (size_t)nHead), p += 4 * nHead;
    for (int o = 0; o < nHead; o++) {
      float s;
      memcpy(&s, scale + 4 * o, 4);
      for (int k = 0; k < headIn; k++, p += 2) {
        int16_t v;
        memcpy(&v, p, 2);
        head[(size_t)o * (size_t)headIn + (size_t)k] = v * s;
      }
    }
  }
  free(d);
}

// ---------- sound -> picture of the sound ----------
static float hann[WIN], mel[BANDS][FFTN / 2 + 1], cosT[FFTN], sinT[FFTN];
static int melA[BANDS], melB[BANDS], rev[FFTN];
static double melOf(double f) { return 1127.0 * log(1.0 + f / 700.0); }
static void tables(void) {
  for (int i = 0; i < WIN; i++) hann[i] = (float)(0.5 - 0.5 * cos(2 * M_PI * i / WIN));
  double lo = melOf(125), hi = melOf(7500), st = (hi - lo) / (BANDS + 1);
  for (int b = 0; b < BANDS; b++) {
    double l = lo + b * st, c = l + st, u = c + st;
    melA[b] = FFTN, melB[b] = 0;
    for (int i = 1; i <= FFTN / 2; i++) {
      double m = melOf(i * 8000.0 / (FFTN / 2)), v = fmin((m - l) / (c - l), (u - m) / (u - c));
      if (v > 0) { mel[b][i] = (float)v; if (i < melA[b]) melA[b] = i; if (i > melB[b]) melB[b] = i; }
    }
  }
  int bits = 0;
  while ((1 << bits) < FFTN) bits++;
  for (int i = 0; i < FFTN; i++) {
    int r = 0;
    for (int b = 0; b < bits; b++) if (i >> b & 1) r |= 1 << (bits - 1 - b);
    rev[i] = r;
    cosT[i] = (float)cos(2 * M_PI * i / FFTN), sinT[i] = (float)-sin(2 * M_PI * i / FFTN);
  }
}
static void fft(float *re, float *im) {
  for (int i = 0; i < FFTN; i++) if (rev[i] > i) {
    float t = re[i]; re[i] = re[rev[i]]; re[rev[i]] = t;
    t = im[i]; im[i] = im[rev[i]]; im[rev[i]] = t;
  }
  for (int s = 2; s <= FFTN; s *= 2)
    for (int a = 0, h = s / 2, k = FFTN / s; a < FFTN; a += s)
      for (int j = 0; j < h; j++) {
        float c = cosT[j * k], d = sinT[j * k], x = re[a + j + h] * c - im[a + j + h] * d, y = re[a + j + h] * d + im[a + j + h] * c;
        re[a + j + h] = re[a + j] - x, im[a + j + h] = im[a + j] - y, re[a + j] += x, im[a + j] += y;
      }
}
static void picture(const float *x, float out[FRAMES][BANDS]) {
  static float re[FFTN], im[FFTN];
  for (int t = 0; t < FRAMES; t += 2) { // two at once: one in the real part, one in the imaginary part
    memset(re, 0, sizeof re), memset(im, 0, sizeof im);
    for (int i = 0; i < WIN; i++) re[i] = x[t * HOP + i] * hann[i], im[i] = x[(t + 1) * HOP + i] * hann[i];
    fft(re, im);
    float ma[FFTN / 2 + 1], mb[FFTN / 2 + 1];
    for (int i = 0; i <= FFTN / 2; i++) {
      int j = (FFTN - i) % FFTN;
      float a = re[i] + re[j], b = im[i] - im[j], c = im[i] + im[j], d = re[j] - re[i];
      ma[i] = 0.5f * sqrtf(a * a + b * b), mb[i] = 0.5f * sqrtf(c * c + d * d);
    }
    for (int b = 0; b < BANDS; b++) {
      float p = 0, q = 0;
      for (int i = melA[b]; i <= melB[b]; i++) p += ma[i] * mel[b][i], q += mb[i] * mel[b][i];
      out[t][b] = logf(p + 0.001f), out[t + 1][b] = logf(q + 0.001f);
    }
  }
}

// ---------- picture -> names ----------
static float buf[2][FRAMES * BANDS * 32];
static FILE *dump; // for training only
// what the network has made of a second of sound, halfway and at the end (mean and peak), and how loud each band is
#define NEAR (1024 + 1024 + 512 + 512 + BANDS + BANDS)
static float near_[NEAR];
static void names(float in[FRAMES][BANDS], float *out) {
  int H = FRAMES, W = BANDS, C = 1, at = 0;
  float *x = buf[0];
  memcpy(x, in, sizeof(float) * FRAMES * BANDS);
  for (int b = 0; b < BANDS; b++) {
    float m = 0, q = 0;
    for (int f = 0; f < FRAMES; f++) m += in[f][b], q += in[f][b] * in[f][b];
    m /= FRAMES, q = q / FRAMES - m * m;
    near_[3072 + b] = m, near_[3072 + BANDS + b] = sqrtf(q > 0 ? q : 0);
  }
  for (int i = 0; i < nNet; i++) {
    const Layer *l = &net[i];
    float *restrict y = buf[at ^= 1];
    if (l->kind < 2) { // 3 by 3, on its own for every channel (or, first of all, from one to 32)
      int s = l->stride, h = (H + s - 1) / s, w = (W + s - 1) / s, o = l->n;
      int pt = ((h - 1) * s + 3 - H) / 2, pl = ((w - 1) * s + 3 - W) / 2;
      if (pt < 0) pt = 0;
      if (pl < 0) pl = 0;
      static float acc[1024];
      static float wt[9][1024];
      for (int c = 0; c < o; c++) for (int k = 0; k < 9; k++) wt[k][c] = l->w[c * 9 + k];
      for (int r = 0; r < h; r++)
        for (int q = 0; q < w; q++) {
          memcpy(acc, l->bias, sizeof(float) * (size_t)o);
          for (int a = 0; a < 3; a++)
            for (int b = 0; b < 3; b++) {
              int yy = r * s - pt + a, xx = q * s - pl + b;
              if (yy < 0 || xx < 0 || yy >= H || xx >= W) continue;
              const float *restrict u = x + ((size_t)yy * (size_t)W + (size_t)xx) * (size_t)C, *restrict v = wt[a * 3 + b];
              if (l->kind) for (int c = 0; c < o; c++) acc[c] += u[c] * v[c];
              else for (int c = 0; c < o; c++) acc[c] += u[0] * v[c];
            }
          float *z = y + ((size_t)r * (size_t)w + (size_t)q) * (size_t)o;
          for (int c = 0; c < o; c++) z[c] = acc[c] < 0 ? 0 : acc[c] > 6 ? 6 : acc[c];
        }
      H = h, W = w, C = o;
    } else {
      int o = l->n;
      if (l->kind == 3) { // the mean over the whole picture first
        static float m[1024];
        memset(m, 0, sizeof m);
        for (int c = 0; c < 1024; c++) near_[1024 + c] = 0;
        for (int p = 0; p < H * W; p++) for (int c = 0; c < C; c++) {
          float v = x[p * C + c];
          m[c] += v;
          if (v > near_[1024 + c]) near_[1024 + c] = v;
        }
        for (int c = 0; c < C; c++) near_[c] = x[c] = m[c] / (float)(H * W);
        if (dump) fwrite(near_, sizeof(float), NEAR, dump);
        H = W = 1;
      }
      for (int p = 0; p < H * W; p++) {
        float *restrict z = y + (size_t)p * (size_t)o;
        const float *u = x + (size_t)p * (size_t)C;
        memcpy(z, l->bias, sizeof(float) * (size_t)o);
        for (int c = 0; c < C; c++) {
          float v = u[c];
          if (v == 0) continue;
          const float *restrict w = l->w + (size_t)c * (size_t)o;
          for (int k = 0; k < o; k++) z[k] += v * w[k];
        }
        if (l->kind == 2) for (int k = 0; k < o; k++) z[k] = z[k] < 0 ? 0 : z[k] > 6 ? 6 : z[k];
      }
      C = o;
      if (l->kind == 2 && o == 512) { // (the last one of this width stays)
        for (int c = 0; c < 1024; c++) near_[2048 + c] = 0;
        for (int p = 0; p < H * W; p++) for (int c = 0; c < o; c++) {
          float v = y[p * o + c];
          near_[2048 + c] += v / (float)(H * W);
          if (v > near_[2560 + c]) near_[2560 + c] = v;
        }
      }
    }
    x = y;
  }
  memcpy(out, x, sizeof(float) * (size_t)C);
  for (int o = 0; o < nHead; o++) {
    const float *w = head + (size_t)o * NEAR;
    float v = headBias[o];
    for (int k = 0; k < NEAR; k++) v += w[k] * near_[k];
    out[C + o] = v;
  }
}

// ---------- any sample rate -> 16000, both ears together ----------
#define ZC 14
#define PH 256
static void take(const int16_t *s, long n, int ch, double from, double rate, float *out) {
  double step = rate / 16000.0, cut = step > 1 ? 0.94 / step : 0.94;
  int half = (int)(ZC / cut) + 1;
  static float *tab;
  static double made;
  if (!tab || made != rate) {
    free(tab);
    tab = get(sizeof(float) * (size_t)(PH + 1) * (size_t)(2 * half));
    made = rate;
    for (int p = 0; p <= PH; p++)
      for (int k = 0; k < 2 * half; k++) {
        double t = (k - half + 1) - (double)p / PH, a = M_PI * t * cut, w = fabs(t) < half ? 0.5 + 0.5 * cos(M_PI * t / half) : 0;
        tab[p * 2 * half + k] = (float)((fabs(a) < 1e-9 ? 1 : sin(a) / a) * cut * w / (32768.0 * ch));
      }
  }
  for (int i = 0; i < LEN; i++) {
    double at = from + i * step;
    long b = (long)floor(at);
    const float *h = tab + (int)lrint((at - (double)b) * PH) * 2 * half;
    float v = 0;
    long a0 = b - half + 1;
    for (int k = 0; k < 2 * half; k++) {
      long j = a0 + k;
      if (j < 0 || j >= n) continue;
      float m = 0;
      for (int c = 0; c < ch; c++) m += s[j * ch + c];
      v += m * h[k];
    }
    out[i] = v;
  }
}

int main(int argc, char **argv) {
  if (argc < 3) { fprintf(stderr, "ears <model> <job>\n"); return 1; }
#ifdef _WIN32
  _setmode(_fileno(stdout), _O_BINARY);
#endif
  FILE *f = fopen(argv[2], "r");
  if (!f) { fprintf(stderr, "cannot read the job\n"); return 1; }
  char line[1024], pcm[512] = "", band[512] = "";
  double rate = 48000, dur = 600, tfrom = 0, seg[256][3];
  int ch = 2, nSeg = 0;
  while (fgets(line, sizeof line, f)) {
    double a, b, c;
    if (sscanf(line, "pcm %511s %lf %d", pcm, &rate, &ch) == 3) continue;
    if (sscanf(line, "seg %lf %lf %lf", &a, &b, &c) == 3 && nSeg < 256) seg[nSeg][0] = a, seg[nSeg][1] = b, seg[nSeg++][2] = c;
    char to[512];
    if (sscanf(line, "dump %511s", to) == 1) dump = fopen(to, "wb");
    sscanf(line, "dur %lf", &dur), sscanf(line, "tfrom %lf", &tfrom), sscanf(line, "band %511s", band);
  }
  fclose(f);
  load(argv[1]);
  tables();
  if (headIn != NEAR) nHead = 0;
  int rows = (int)(dur < 1 ? 1 : dur > 3600 ? 3600 : dur) + 2, K = nNames + nHead;
  char *all = get((size_t)rows * (size_t)(K + 1));
  memset(all, ' ', (size_t)rows * (size_t)(K + 1));
  if (band[0] && (f = fopen(band, "rb"))) {
    int r = 0, k = 0;
    if (fscanf(f, "band1 %d %d", &r, &k) == 2 && k == K) {
      fgetc(f);
      for (int i = 0; i < r; i++) {
        char *to = i < rows ? all + i * (K + 1) : line;
        if (i >= rows || fread(to, 1, (size_t)K + 1, f) != (size_t)K + 1) break;
      }
    }
    fclose(f);
  }
  int added = 0;
  if (pcm[0] && nSeg && (f = fopen(pcm, "rb"))) {
    fseek(f, 0, SEEK_END);
    long bytes = ftell(f), n = bytes / 2 / ch;
    fseek(f, 0, SEEK_SET);
    int16_t *s = get((size_t)bytes + 2);
    n = (long)(fread(s, 2 * (size_t)ch, (size_t)n, f));
    fclose(f);
    // as loud as the recordings the network knows, however far down the player is turned
    double e = 0;
    long cnt = 0;
    for (long i = 0; i < n * ch; i += 3) e += (double)s[i] * s[i], cnt++;
    double rms = sqrt(e / (cnt ? cnt : 1)) / 32768;
    float gain = rms < 2e-5 ? 1 : (float)(0.12 / rms);
    if (gain > 40) gain = 40;
    static float x[LEN], pic[FRAMES][BANDS], y[1024];
    for (int g = 0; g < nSeg; g++) {
      double end = seg[g][2] + (seg[g][1] - seg[g][0]) / rate;
      for (int k = (int)ceil(seg[g][2] - 1e-6); k + 0.976 <= end && k < rows; k++) {
        char *row = all + k * (K + 1);
        take(s, n, ch, seg[g][0] + (k - seg[g][2]) * rate, rate, x);
        for (int i = 0; i < LEN; i++) x[i] *= gain;
        picture(x, pic);
        names(pic, y);
        for (int i = 0; i < K; i++) {
          int q = (int)lrintf((y[i] + 9.0f) / 0.15f);
          row[i] = (char)('!' + (q < 0 ? 0 : q > 93 ? 93 : q));
        }
        added++;
      }
    }
    free(s);
  }
  if (band[0] && added && (f = fopen(band, "wb"))) {
    fprintf(f, "band1 %d %d\n", rows, K);
    for (int i = 0; i < rows; i++) all[i * (K + 1) + K] = '\n';
    fwrite(all, 1, (size_t)rows * (size_t)(K + 1), f);
    fclose(f);
  }
  if (dump) fclose(dump);
  for (int i = (int)tfrom; i < rows; i++)
    if (all[i * (K + 1)] != ' ') printf("b %d %.*s\n", i, K, all + i * (K + 1));
  return 0;
}
