// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
import AppKit
import WebKit
import ScreenCaptureKit
import Accelerate
import AVFoundation
import Carbon
import IOKit.ps
import ServiceManagement
import CoreAudio

// MARK: - Shell

func shell(_ cmd: String) -> String {
    let p = Process()
    p.executableURL = URL(fileURLWithPath: "/bin/bash")
    p.arguments = ["-c", cmd]
    var env = ProcessInfo.processInfo.environment
    env["PATH"] = "/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin"
    p.environment = env
    let out = Pipe()
    p.standardOutput = out
    p.standardError = FileHandle.nullDevice
    do { try p.run() } catch { return "" }
    let data = out.fileHandleForReading.readDataToEndOfFile()
    p.waitUntilExit()
    return String(decoding: data, as: UTF8.self)
}

func osa(_ lines: [String]) -> String {
    let p = Process()
    p.executableURL = URL(fileURLWithPath: "/usr/bin/osascript")
    var args: [String] = []
    for l in lines { args.append("-e"); args.append(l) }
    p.arguments = args
    let out = Pipe()
    p.standardOutput = out
    p.standardError = FileHandle.nullDevice
    do { try p.run() } catch { return "" }
    let data = out.fileHandleForReading.readDataToEndOfFile()
    p.waitUntilExit()
    return String(decoding: data, as: UTF8.self)
}

// MARK: - Now playing (Spotify + Apple Music)

final class NowPlaying: @unchecked Sendable {
    let queue = DispatchQueue(label: "lyrics.nowplaying")
    private var last = "spotify"
    private let lock = NSLock()
    private var _info = ""
    private var _playing = false
    var info: String { lock.lock(); defer { lock.unlock() }; return _info }
    var playing: Bool { lock.lock(); defer { lock.unlock() }; return _playing }

    func control(_ cmd: String) {
        queue.async {
            let app = self.last == "music" ? "Music" : "Spotify"
            _ = osa(["tell application \"" + app + "\" to " + cmd])
        }
    }
    private var art: [String: String] = [:]
    private var asked: Set<String> = []

    private let script = [
        "set sp to \"\"",
        "set mu to \"\"",
        "try",
        "if application \"Spotify\" is running then",
        "tell application \"Spotify\" to set sp to (player state as string) & tab & name of current track & tab & artist of current track & tab & artwork url of current track & tab & player position & tab & (duration of current track) / 1000",
        "end if",
        "end try",
        "try",
        "if application \"Music\" is running then",
        "tell application \"Music\"",
        "if player state is not stopped then",
        "set nm to \"\"",
        "set ar to \"\"",
        "set du to 0",
        "set ps to 0",
        "try",
        "set nm to name of current track",
        "end try",
        "try",
        "set ar to artist of current track",
        "end try",
        "try",
        "set du to duration of current track",
        "end try",
        "try",
        "set ps to player position",
        "end try",
        "set mu to (player state as string) & tab & nm & tab & ar & tab & \"-\" & tab & ps & tab & du",
        "end if",
        "end tell",
        "end if",
        "end try",
        "return sp & linefeed & mu",
    ]

    // Called on `queue`.
    func poll() -> String {
        let raw = osa(script).trimmingCharacters(in: .newlines)
        let parts = raw.components(separatedBy: "\n")
        let sp = parts.count > 0 ? parts[0] : ""
        let mu = parts.count > 1 ? parts[1] : ""
        let spPlaying = sp.hasPrefix("playing")
        let muPlaying = mu.hasPrefix("playing")
        var pick = last
        if spPlaying { pick = "spotify" } else if muPlaying { pick = "music" } else if pick == "spotify" && sp.isEmpty && !mu.isEmpty { pick = "music" } else if pick == "music" && mu.isEmpty && !sp.isEmpty { pick = "spotify" }
        last = pick
        var line = pick == "spotify" ? sp : mu
        let fields = line.components(separatedBy: "\t")
        lock.lock()
        _playing = line.hasPrefix("playing")
        _info = fields.count >= 3 ? fields[1] + " \u{2014} " + fields[2] : ""
        lock.unlock()
        if pick == "music" && !line.isEmpty {
            var f = line.components(separatedBy: "\t")
            if f.count >= 6 {
                let key = f[2] + " - " + f[1]
                f[3] = art[key] ?? ""
                if art[key] == nil && !asked.contains(key) { asked.insert(key); fetchArt(key: key, artist: f[2], track: f[1]) }
                line = f.joined(separator: "\t")
            }
        }
        return line + "\u{1}" + pick
    }

    private func fetchArt(key: String, artist: String, track: String) {
        var c = URLComponents(string: "https://itunes.apple.com/search")
        c?.queryItems = [URLQueryItem(name: "term", value: artist + " " + track), URLQueryItem(name: "entity", value: "song"), URLQueryItem(name: "limit", value: "1")]
        guard let url = c?.url else { return }
        URLSession.shared.dataTask(with: url) { [weak self] data, _, _ in
            guard let self = self, let data = data,
                  let obj = try? JSONSerialization.jsonObject(with: data) as? [String: Any],
                  let res = obj["results"] as? [[String: Any]], let first = res.first,
                  let a = first["artworkUrl100"] as? String else { return }
            let big = a.replacingOccurrences(of: "100x100", with: "600x600")
            self.queue.async { self.art[key] = big }
        }.resume()
    }
}

// MARK: - The sound of the current song (for Auto sync)

// Held in memory only. Auto sync asks for the part it needs, works it out on this computer and deletes it again.
final class Heard: @unchecked Sendable {
    static let shared = Heard()
    private let lock = NSLock()
    private var pcm: [Int16] = [] // left, right, left, right...
    private var base = 0 // frames already dropped from the front
    private var marks: [(frame: Int, time: Double)] = [] // when a frame was heard; a new one whenever the sound was interrupted
    private var rate = 48000.0
    private var _live = false
    private let most = 8 * 60.0
    var live: Bool {
        get { lock.lock(); defer { lock.unlock() }; return _live }
        set { lock.lock(); _live = newValue; lock.unlock() }
    }
    var from: Double { lock.lock(); defer { lock.unlock() }; return marks.isEmpty ? 0 : time(base) }

    func add(_ s: [Int16], _ r: Double, at t: Double) {
        lock.lock()
        defer { lock.unlock() }
        if r != rate { pcm = []; marks = []; base = 0; rate = r }
        let f = base + pcm.count / 2
        if marks.isEmpty || abs(time(f) - t) > 0.03 { marks.append((f, t)) }
        pcm.append(contentsOf: s)
        if Double(pcm.count / 2) > most * rate { drop(base + Int(60 * rate)) }
    }

    private func time(_ f: Int) -> Double {
        guard let m = marks.last(where: { $0.frame <= f }) ?? marks.first else { return 0 }
        return m.time + Double(f - m.frame) / rate
    }

    private func frame(_ t: Double) -> Int {
        let end = base + pcm.count / 2
        guard let i = marks.lastIndex(where: { $0.time <= t }) else { return base }
        let stop = i + 1 < marks.count ? marks[i + 1].frame : end
        return max(base, min(stop, marks[i].frame + Int((t - marks[i].time) * rate)))
    }

    private func drop(_ f: Int) {
        let n = min(max(0, f - base), pcm.count / 2)
        if n == 0 { return }
        let t = time(base + n)
        pcm.removeFirst(n * 2)
        base += n
        marks = [(base, t)] + marks.filter { $0.frame > base }
    }

    // everything from before the current song
    func forget(before t: Double) {
        lock.lock()
        defer { lock.unlock() }
        if !marks.isEmpty { drop(frame(t)) }
    }

    func save(from a: Double, to b: Double, _ url: URL) -> String {
        lock.lock()
        let f0 = frame(a), f1 = max(f0, frame(b))
        let part = Array(pcm[(f0 - base) * 2..<(f1 - base) * 2])
        var m: [[Double]] = f1 > f0 ? [[0, time(f0)]] : []
        for k in marks where k.frame > f0 && k.frame < f1 { m.append([Double(k.frame - f0), k.time]) }
        let r = rate
        lock.unlock()
        let data = part.withUnsafeBytes { Data($0) }
        guard (try? data.write(to: url)) != nil else { return "{}" }
        return json(["rate": r, "ch": 2, "n": f1 - f0, "marks": m])
    }
}

func json(_ o: [String: Any]) -> String {
    guard let d = try? JSONSerialization.data(withJSONObject: o) else { return "{}" }
    return String(decoding: d, as: UTF8.self)
}

private func audioValue<T>(_ id: AudioObjectID, _ what: AudioObjectPropertySelector, _ scope: AudioObjectPropertyScope, _ zero: T) -> T {
    var v = zero
    var size = UInt32(MemoryLayout<T>.size)
    var addr = AudioObjectPropertyAddress(mSelector: what, mScope: scope, mElement: kAudioObjectPropertyElementMain)
    let err = withUnsafeMutablePointer(to: &v) { AudioObjectGetPropertyData(id, &addr, 0, nil, &size, $0) }
    return err == noErr ? v : zero
}

// How long the sound takes from the player to the ear: next to nothing for built-in speakers, a lot more for Bluetooth headphones
func outputLatency() -> Double {
    let out = kAudioObjectPropertyScopeOutput
    let dev = audioValue(AudioObjectID(kAudioObjectSystemObject), kAudioHardwarePropertyDefaultOutputDevice, kAudioObjectPropertyScopeGlobal, AudioObjectID(kAudioObjectUnknown))
    if dev == AudioObjectID(kAudioObjectUnknown) { return 0 }
    let rate = audioValue(dev, kAudioDevicePropertyNominalSampleRate, kAudioObjectPropertyScopeGlobal, Float64(0))
    if rate < 8000 { return 0 }
    var frames = Double(audioValue(dev, kAudioDevicePropertyLatency, out, UInt32(0)))
    frames += Double(audioValue(dev, kAudioDevicePropertySafetyOffset, out, UInt32(0)))
    frames += Double(audioValue(dev, kAudioDevicePropertyBufferFrameSize, kAudioObjectPropertyScopeGlobal, UInt32(0)))
    let stream = audioValue(dev, kAudioDevicePropertyStreams, out, AudioObjectID(kAudioObjectUnknown))
    if stream != AudioObjectID(kAudioObjectUnknown) { frames += Double(audioValue(stream, kAudioStreamPropertyLatency, kAudioObjectPropertyScopeGlobal, UInt32(0))) }
    return min(0.6, max(0, frames / rate))
}

let syncFolder: URL = {
    let c = FileManager.default.urls(for: .cachesDirectory, in: .userDomainMask).first ?? URL(fileURLWithPath: NSTemporaryDirectory())
    let u = c.appendingPathComponent((Bundle.main.bundleIdentifier ?? "app.lyrics.show") + "/sync")
    try? FileManager.default.createDirectory(at: u, withIntermediateDirectories: true)
    return u
}()

// MARK: - System audio tap (Core Audio, needs only "System Audio Recording")

final class SystemTap {
    var onSamples: (([Float], Double) -> Void)?
    private var tapID = AudioObjectID(kAudioObjectUnknown)
    private var aggID = AudioObjectID(kAudioObjectUnknown)
    private var procID: AudioDeviceIOProcID?
    private let q = DispatchQueue(label: "lyrics.tap")
    var running: Bool { procID != nil }

    func start() throws {
        if procID != nil { return }
        let desc = CATapDescription(stereoGlobalTapButExcludeProcesses: [])
        desc.uuid = UUID()
        desc.isPrivate = true
        desc.muteBehavior = .unmuted
        var tid = AudioObjectID(kAudioObjectUnknown)
        var err = AudioHardwareCreateProcessTap(desc, &tid)
        guard err == noErr else { throw NSError(domain: "tap", code: Int(err)) }
        tapID = tid
        var fmt = AudioStreamBasicDescription()
        var size = UInt32(MemoryLayout<AudioStreamBasicDescription>.size)
        var addr = AudioObjectPropertyAddress(mSelector: kAudioTapPropertyFormat, mScope: kAudioObjectPropertyScopeGlobal, mElement: kAudioObjectPropertyElementMain)
        _ = AudioObjectGetPropertyData(tid, &addr, 0, nil, &size, &fmt)
        let sr = fmt.mSampleRate > 0 ? fmt.mSampleRate : 48000
        let dict: [String: Any] = [
            kAudioAggregateDeviceNameKey: "LyricsTap",
            kAudioAggregateDeviceUIDKey: UUID().uuidString,
            kAudioAggregateDeviceIsPrivateKey: true,
            kAudioAggregateDeviceIsStackedKey: false,
            kAudioAggregateDeviceTapAutoStartKey: true,
            kAudioAggregateDeviceTapListKey: [[kAudioSubTapUIDKey: desc.uuid.uuidString, kAudioSubTapDriftCompensationKey: true]],
        ]
        var agg = AudioObjectID(kAudioObjectUnknown)
        err = AudioHardwareCreateAggregateDevice(dict as CFDictionary, &agg)
        guard err == noErr else { stop(); throw NSError(domain: "agg", code: Int(err)) }
        aggID = agg
        var pid: AudioDeviceIOProcID?
        err = AudioDeviceCreateIOProcIDWithBlock(&pid, agg, q) { [weak self] _, inData, inTime, _, _ in
            let abl = UnsafeMutableAudioBufferListPointer(UnsafeMutablePointer(mutating: inData))
            guard let b = abl.first, let p = b.mData else { return }
            let ch = max(1, Int(b.mNumberChannels))
            let n = Int(b.mDataByteSize) / MemoryLayout<Float>.size / ch
            if n == 0 { return }
            let f = p.assumingMemoryBound(to: Float.self)
            var mono = [Float](repeating: 0, count: n)
            for i in 0..<n {
                var v: Float = 0
                for c in 0..<ch { v += f[i * ch + c] }
                mono[i] = v / Float(ch)
            }
            self?.onSamples?(mono, sr)
            // the same sound in stereo for Auto sync: that is how the voice is told apart from the band
            var g = f, step = ch
            if ch > 1 { g = f + 1 } else if abl.count > 1, let q = abl[1].mData, Int(abl[1].mDataByteSize) / MemoryLayout<Float>.size >= n { g = q.assumingMemoryBound(to: Float.self); step = 1 }
            var both = [Int16](repeating: 0, count: n * 2)
            for i in 0..<n {
                both[i * 2] = Int16(max(-1, min(1, f[i * step])) * 32767)
                both[i * 2 + 1] = Int16(max(-1, min(1, g[i * step])) * 32767)
            }
            let now = CACurrentMediaTime()
            var at = inTime.pointee.mFlags.contains(.hostTimeValid) ? AVAudioTime.seconds(forHostTime: inTime.pointee.mHostTime) : 0
            if abs(at - now) > 0.5 { at = now - Double(n) / sr }
            Heard.shared.add(both, sr, at: at)
        }
        guard err == noErr, let pid = pid else { stop(); throw NSError(domain: "io", code: Int(err)) }
        procID = pid
        err = AudioDeviceStart(agg, pid)
        if err != noErr { stop(); throw NSError(domain: "start", code: Int(err)) }
        Heard.shared.live = true
    }

    func stop() {
        if let p = procID { _ = AudioDeviceStop(aggID, p); _ = AudioDeviceDestroyIOProcID(aggID, p) }
        procID = nil
        Heard.shared.live = false
        if aggID != AudioObjectID(kAudioObjectUnknown) { _ = AudioHardwareDestroyAggregateDevice(aggID); aggID = AudioObjectID(kAudioObjectUnknown) }
        if tapID != AudioObjectID(kAudioObjectUnknown) { _ = AudioHardwareDestroyProcessTap(tapID); tapID = AudioObjectID(kAudioObjectUnknown) }
    }
}

// MARK: - Live audio analysis (beat, bass, spectrum, drops)

final class AudioTap: NSObject, SCStreamOutput, SCStreamDelegate {
    var send: (@Sendable (String) -> Void)?
    private var stream: SCStream?
    private let q = DispatchQueue(label: "lyrics.audio")
    private let N = 2048
    private let hop = 512
    private var buf: [Float] = []
    private var dft: vDSP.DiscreteFourierTransform<Float>?
    private var win: [Float] = []
    private var zeros: [Float] = []
    private var prevLog: [Float] = []
    private var env: [Float] = []
    private var fluxHist: [Float] = []
    private var frame = 0
    private var sr: Double = 48000
    private var bpm: Double = 0
    private var pending: Double = 0
    private var pendingVotes = 0
    private var lastBeat: Double = 0
    private var lastOnset: Double = 0
    private var specMax: [Float] = Array(repeating: 0.001, count: 28)
    private var spec: [Float] = Array(repeating: 0, count: 28)
    private var raw: [Float] = Array(repeating: 0, count: 28)
    private var bassMax: Float = 0.001
    private var bass: Float = 0
    private var fast: Float = 0
    private var slow: Float = 0
    private var drops = 0
    private var lastDrop: Double = 0
    private let sys = SystemTap()
    var running: Bool { sys.running }
    var currentBPM: Double { bpm }

    private func feed(_ s: [Float], _ rate: Double) {
        sr = rate
        buf.append(contentsOf: s)
        while buf.count >= N {
            analyze(Array(buf[0..<N]))
            buf.removeFirst(hop)
        }
        if buf.count > N * 8 { buf.removeFirst(buf.count - N) }
    }

    func start() async throws {
        if sys.running { return }
        sys.onSamples = { [weak self] smp, rate in
            guard let self = self else { return }
            self.q.async { self.feed(smp, rate) }
        }
        try sys.start()
    }

    func startScreenCapture() async throws {
        if stream != nil { return }
        let content = try await SCShareableContent.excludingDesktopWindows(false, onScreenWindowsOnly: true)
        guard let display = content.displays.first else { return }
        let me = content.applications.filter { $0.bundleIdentifier == Bundle.main.bundleIdentifier }
        let filter = SCContentFilter(display: display, excludingApplications: me, exceptingWindows: [])
        let cfg = SCStreamConfiguration()
        cfg.capturesAudio = true
        cfg.excludesCurrentProcessAudio = true
        cfg.sampleRate = 48000
        cfg.channelCount = 1
        cfg.width = 2
        cfg.height = 2
        cfg.minimumFrameInterval = CMTime(value: 1, timescale: 1)
        let s = SCStream(filter: filter, configuration: cfg, delegate: self)
        try s.addStreamOutput(self, type: .audio, sampleHandlerQueue: q)
        try s.addStreamOutput(self, type: .screen, sampleHandlerQueue: q)
        try await s.startCapture()
        stream = s
    }

    func stop() {
        guard sys.running else { return }
        sys.stop()
        send?("{\"on\":false,\"bpm\":0,\"bass\":0,\"level\":0,\"beatAge\":-1,\"drop\":0,\"spec\":[]}")
    }

    func stream(_ stream: SCStream, didStopWithError error: Error) {
        self.stream = nil
    }

    func stream(_ stream: SCStream, didOutputSampleBuffer sampleBuffer: CMSampleBuffer, of type: SCStreamOutputType) {
        guard type == .audio, sampleBuffer.isValid else { return }
        if let fd = CMSampleBufferGetFormatDescription(sampleBuffer), let asbd = CMAudioFormatDescriptionGetStreamBasicDescription(fd) {
            sr = asbd.pointee.mSampleRate
        }
        try? sampleBuffer.withAudioBufferList { list, _ in
            guard let first = list.first, let ptr = first.mData else { return }
            let n = Int(first.mDataByteSize) / MemoryLayout<Float>.size
            let f = ptr.assumingMemoryBound(to: Float.self)
            buf.append(contentsOf: UnsafeBufferPointer(start: f, count: n))
        }
        while buf.count >= N {
            analyze(Array(buf[0..<N]))
            buf.removeFirst(hop)
        }
        if buf.count > N * 8 { buf.removeFirst(buf.count - N) }
    }

    private func analyze(_ x: [Float]) {
        if dft == nil {
            dft = try? vDSP.DiscreteFourierTransform(count: N, direction: .forward, transformType: .complexComplex, ofType: Float.self)
            win = vDSP.window(ofType: Float.self, usingSequence: .hanningDenormalized, count: N, isHalfWindow: false)
            zeros = Array(repeating: 0, count: N)
            prevLog = Array(repeating: 0, count: N / 2)
        }
        guard let dft = dft else { return }
        frame += 1
        let now = CACurrentMediaTime()
        let fps = sr / Double(hop)
        let xw = vDSP.multiply(x, win)
        var outRe = [Float](repeating: 0, count: N)
        var outIm = [Float](repeating: 0, count: N)
        dft.transform(inputReal: xw, inputImaginary: zeros, outputReal: &outRe, outputImaginary: &outIm)
        let half = N / 2
        var mag = [Float](repeating: 0, count: half)
        for i in 0..<half { mag[i] = sqrtf(outRe[i] * outRe[i] + outIm[i] * outIm[i]) / Float(N) }
        let binHz = sr / Double(N)

        // Loudness
        var rms: Float = 0
        vDSP_rmsqv(x, 1, &rms, vDSP_Length(N))
        fast = fast * 0.9 + rms * 0.1
        slow = slow * 0.998 + rms * 0.002

        // Bass
        let bEnd = max(3, Int(160 / binHz))
        var b: Float = 0
        for i in 1..<bEnd { b += mag[i] }
        bassMax = max(bassMax * 0.999, b)
        bass = bass * 0.5 + min(1, b / bassMax) * 0.5

        // Spectral flux onset envelope (focus on lows and mids)
        let fEnd = min(half, Int(5000 / binHz))
        var flux: Float = 0
        for i in 1..<fEnd {
            let l = log1pf(mag[i] * 1000)
            let d = l - prevLog[i]
            if d > 0 { flux += i < bEnd ? d * 2 : d }
            prevLog[i] = l
        }
        env.append(flux)
        if env.count > Int(fps * 8) { env.removeFirst(env.count - Int(fps * 8)) }
        fluxHist.append(flux)
        if fluxHist.count > Int(fps) { fluxHist.removeFirst() }
        let mean = fluxHist.reduce(0, +) / Float(max(1, fluxHist.count))
        var sd: Float = 0
        for v in fluxHist { sd += (v - mean) * (v - mean) }
        sd = sqrtf(sd / Float(max(1, fluxHist.count)))
        let onset = flux > mean + sd * 1.4 && now - lastOnset > 0.18 && rms > 0.002
        if onset { lastOnset = now }

        // Tempo by autocorrelation every ~0.5s
        if frame % Int(fps / 2) == 0 && env.count > Int(fps * 4) { estimateTempo(fps: fps) }

        // Beat phase: snap to onsets near the grid, otherwise keep the flywheel going
        if bpm > 0 {
            let period = 60 / bpm
            let next = lastBeat + period
            if onset && (abs(now - next) < period * 0.18 || now - lastBeat > period * 1.6) { lastBeat = now }
            else if now > next + period * 0.12 { lastBeat = next }
        } else if onset { lastBeat = now }

        // Drop: sudden jump in loudness after a quieter stretch
        if fast > slow * 1.9 && fast > 0.03 && now - lastDrop > 10 { drops += 1; lastDrop = now }

        // 28 log-spaced bands
        let lo = 40.0, hi = min(14000.0, sr / 2 - 100)
        for k in 0..<28 {
            let a = lo * pow(hi / lo, Double(k) / 28), z = lo * pow(hi / lo, Double(k + 1) / 28)
            let i0 = max(1, Int(a / binHz)), i1 = max(i0 + 1, min(half, Int(z / binHz)))
            var s: Float = 0
            for i in i0..<i1 { s += mag[i] }
            let v = log1pf(s / Float(i1 - i0) * 4000)
            raw[k] = v
            specMax[k] = max(specMax[k] * 0.997, v)
            spec[k] = spec[k] * 0.4 + min(1, v / max(specMax[k], 0.001)) * 0.6
        }

        if frame % 3 == 0 {
            let on = slow > 0.001 && bpm > 0
            let age = lastBeat > 0 ? Int((now - lastBeat) * 1000) : -1
            let sp = spec.map { String(format: "%.2f", $0) }.joined(separator: ",")
            let js = String(format: "{\"on\":%@,\"bpm\":%.2f,\"bass\":%.3f,\"level\":%.4f,\"beatAge\":%ld,\"drop\":%ld,\"spec\":[%@],\"raw\":[%@]}", on ? "true" : "false", bpm, bass, fast, age, drops, sp, raw.map { String(format: "%.2f", $0) }.joined(separator: ","))
            send?(js)
        }
    }

    private func estimateTempo(fps: Double) {
        let n = env.count
        let m = env.reduce(0, +) / Float(n)
        let e = env.map { max(0, $0 - m) }
        let minLag = Int(fps * 60 / 185), maxLag = Int(fps * 60 / 68)
        var best = 0.0, bestLag = 0
        for lag in minLag...maxLag {
            var s: Float = 0
            var i = lag
            while i < n { s += e[i] * e[i - lag]; i += 1 }
            let cand = 60 * fps / Double(lag)
            let prior = exp(-pow(log2(cand / 120), 2) / 0.6)
            let score = Double(s) / Double(n - lag) * prior
            if score > best { best = score; bestLag = lag }
        }
        guard bestLag > 0, best > 0 else { return }
        let cand = 60 * fps / Double(bestLag)
        if bpm == 0 { bpm = cand; return }
        if abs(cand - bpm) / bpm < 0.06 { bpm = bpm * 0.8 + cand * 0.2; pendingVotes = 0; return }
        if abs(cand - pending) / max(pending, 1) < 0.06 { pendingVotes += 1 } else { pending = cand; pendingVotes = 1 }
        if pendingVotes >= 4 { bpm = pending; pendingVotes = 0 }
    }
}

// MARK: - Clip recorder (records the show's display with system audio)

final class Recorder: NSObject, SCRecordingOutputDelegate, SCStreamDelegate {
    private var stream: SCStream?
    private var output: SCRecordingOutput?
    private(set) var url: URL?
    var recording: Bool { stream != nil }

    func start(screen: NSScreen) async throws {
        let content = try await SCShareableContent.excludingDesktopWindows(false, onScreenWindowsOnly: true)
        let id = (screen.deviceDescription[NSDeviceDescriptionKey("NSScreenNumber")] as? NSNumber)?.uint32Value ?? CGMainDisplayID()
        guard let display = content.displays.first(where: { $0.displayID == id }) ?? content.displays.first else { return }
        let filter = SCContentFilter(display: display, excludingWindows: [])
        let cfg = SCStreamConfiguration()
        let scale = screen.backingScaleFactor
        cfg.width = Int(CGFloat(display.width) * scale)
        cfg.height = Int(CGFloat(display.height) * scale)
        cfg.minimumFrameInterval = CMTime(value: 1, timescale: 60)
        cfg.capturesAudio = true
        cfg.showsCursor = false
        let dir = FileManager.default.homeDirectoryForCurrentUser.appendingPathComponent("Movies/Lyrics Clips")
        try FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
        let f = DateFormatter()
        f.dateFormat = "yyyy-MM-dd HH.mm.ss"
        let u = dir.appendingPathComponent("Lyrics \(f.string(from: Date())).mov")
        let rc = SCRecordingOutputConfiguration()
        rc.outputURL = u
        rc.outputFileType = .mov
        rc.videoCodecType = .hevc
        let out = SCRecordingOutput(configuration: rc, delegate: self)
        let s = SCStream(filter: filter, configuration: cfg, delegate: self)
        try s.addRecordingOutput(out)
        try await s.startCapture()
        stream = s
        output = out
        url = u
    }

    func stop() async -> URL? {
        guard let s = stream else { return nil }
        try? await s.stopCapture()
        stream = nil
        output = nil
        return url
    }

    func stream(_ stream: SCStream, didStopWithError error: Error) {
        self.stream = nil
    }
}

// MARK: - Global hotkeys (no permission needed)

var hotKeyAction: ((UInt32) -> Void)?

func installHotKeys(_ keys: [(UInt32, UInt32, UInt32)]) {
    var spec = EventTypeSpec(eventClass: OSType(kEventClassKeyboard), eventKind: UInt32(kEventHotKeyPressed))
    InstallEventHandler(GetApplicationEventTarget(), { _, event, _ in
        var hk = EventHotKeyID()
        GetEventParameter(event, EventParamName(kEventParamDirectObject), EventParamType(typeEventHotKeyID), nil, MemoryLayout<EventHotKeyID>.size, nil, &hk)
        let id = hk.id
        DispatchQueue.main.async { hotKeyAction?(id) }
        return noErr
    }, 1, &spec, nil, nil)
    for (id, code, mods) in keys {
        var ref: EventHotKeyRef?
        RegisterEventHotKey(code, mods, EventHotKeyID(signature: OSType(0x4C595243), id: id), GetApplicationEventTarget(), 0, &ref)
    }
}

// MARK: - Window + bridge

final class ShowWindow: NSWindow {
    override func constrainFrameRect(_ frameRect: NSRect, to screen: NSScreen?) -> NSRect { frameRect }
    override var canBecomeKey: Bool { true }
    override var canBecomeMain: Bool { true }
}

final class DragBar: NSView {
    var onDouble: (() -> Void)?
    override var mouseDownCanMoveWindow: Bool { true }
    override func mouseDown(with event: NSEvent) {
        if event.clickCount == 2 { onDouble?() } else { window?.performDrag(with: event) }
    }
}

// The page may run commands, so the way to them has a lock. The page is handed this key before anything else runs in it, and hides it.
// Code of mods lives in the same page and never sees it. A message without the key is not answered.
let bridgeKey = UUID().uuidString + UUID().uuidString

@MainActor
func trusted(_ message: WKScriptMessage) -> String? {
    guard message.frameInfo.isMainFrame, let o = message.body as? [String: Any], let k = o["k"] as? String, k == bridgeKey else { return nil }
    return o["c"] as? String
}

@MainActor
final class RunBridge: NSObject, WKScriptMessageHandlerWithReply {
    let np = NowPlaying()
    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage, replyHandler: @escaping (Any?, String?) -> Void) {
        guard let cmd = trusted(message) else {
            replyHandler(nil, "not allowed")
            return
        }
        let reply = replyHandler
        if cmd == "__NOWPLAYING__" {
            np.queue.async { [np] in
                let out = np.poll()
                DispatchQueue.main.async { reply(out, nil) }
            }
            return
        }
        if cmd == "__CLOCK__" {
            let h = Heard.shared
            var o: [String: Any] = ["lat": outputLatency(), "on": h.live, "from": h.from, "res": Bundle.main.resourcePath ?? "", "dir": syncFolder.path]
            o["t"] = CACurrentMediaTime()
            reply(json(o), nil)
            return
        }
        let part = cmd.components(separatedBy: "\t")
        if part[0] == "__FORGET__", part.count == 2 {
            Heard.shared.forget(before: Double(part[1]) ?? 0)
            reply("", nil)
            return
        }
        if part[0] == "__HEARD__", part.count == 4 {
            let a = Double(part[1]) ?? 0, b = Double(part[2]) ?? 0
            let url = syncFolder.appendingPathComponent((part[3] as NSString).lastPathComponent)
            DispatchQueue.global(qos: .userInitiated).async {
                let out = Heard.shared.save(from: a, to: b, url)
                DispatchQueue.main.async { reply(out, nil) }
            }
            return
        }
        DispatchQueue.global(qos: .userInitiated).async {
            let out = shell(cmd)
            DispatchQueue.main.async { reply(out, nil) }
        }
    }
}

@MainActor
final class UIBridge: NSObject, WKScriptMessageHandler {
    var onMessage: ((String) -> Void)?
    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        if let m = trusted(message) { onMessage?(m) }
    }
}

// MARK: - App

@MainActor
final class AppDelegate: NSObject, NSApplicationDelegate, NSMenuDelegate, NSWindowDelegate, WKNavigationDelegate, WKUIDelegate {
    var window: ShowWindow!
    var dragBar: DragBar!
    var web: WKWebView!
    var status: NSStatusItem!
    let runBridge = RunBridge()
    let uiBridge = UIBridge()
    let audio = AudioTap()
    let recorder = Recorder()
    var shown = false
    var audioWanted = UserDefaults.standard.object(forKey: "audioSync") as? Bool ?? true
    var onTop = UserDefaults.standard.bool(forKey: "onTop")
    var audioError = ""
    var powerTimer: Timer?
    var autoTimer: Timer?
    var mini = UserDefaults.standard.bool(forKey: "mini")
    var corner = UserDefaults.standard.integer(forKey: "corner")
    var autoShow = UserDefaults.standard.bool(forKey: "autoShow")
    var wasPlaying = false

    func applicationDidFinishLaunching(_ notification: Notification) {
        buildMainMenu()
        let cfg = WKWebViewConfiguration()
        cfg.preferences.setValue(true, forKey: "developerExtrasEnabled")
        cfg.userContentController.addUserScript(WKUserScript(source: "if (location.protocol === 'file:') window.__lyricsKey = '" + bridgeKey + "';", injectionTime: .atDocumentStart, forMainFrameOnly: true))
        cfg.userContentController.addScriptMessageHandler(runBridge, contentWorld: .page, name: "run")
        cfg.userContentController.add(uiBridge, name: "ui")
        uiBridge.onMessage = { [weak self] m in
            guard let self = self else { return }
            if m.hasPrefix("share\t") {
                self.share(String(m.dropFirst(6)))
                return
            }
            switch m {
            case "hide": self.hide()
            case "windowed": if !self.windowed && !self.mini { self.toggleFull() }
            case "full": self.toggleFull()
            case "mini": self.toggleMini()
            case "ontop": self.toggleOnTop()
            case "autoshow": self.toggleAutoShow()
            case "login": self.toggleLogin()
            case "audio": self.toggleAudio()
            case "display": self.nextDisplay()
            case "record": self.toggleRecord()
            case "snapshot": self.snapshot()
            case "clips": self.openClips()
            case "privacy": self.openPrivacy()
            default: break
            }
            self.pushState()
        }

        window = ShowWindow(contentRect: NSRect(x: 0, y: 0, width: 1280, height: 720), styleMask: [.titled, .closable, .miniaturizable, .resizable, .fullSizeContentView], backing: .buffered, defer: false)
        window.title = "Lyrics"
        window.titlebarAppearsTransparent = true
        window.titleVisibility = .hidden
        window.backgroundColor = .black
        window.isOpaque = true
        window.isReleasedWhenClosed = false
        window.minSize = NSSize(width: 360, height: 220)
        window.delegate = self
        let box = NSView(frame: NSRect(x: 0, y: 0, width: 1280, height: 720))
        web = WKWebView(frame: box.bounds, configuration: cfg)
        web.autoresizingMask = [.width, .height]
        web.navigationDelegate = self
        web.uiDelegate = self
        box.addSubview(web)
        dragBar = DragBar(frame: NSRect(x: 0, y: box.bounds.height - 30, width: box.bounds.width, height: 30))
        dragBar.autoresizingMask = [.width, .minYMargin]
        dragBar.onDouble = { [weak self] in self?.toggleFull() }
        box.addSubview(dragBar)
        window.contentView = box
        if let z = window.standardWindowButton(.zoomButton) { z.target = self; z.action = #selector(toggleFull) }

        audio.send = { [weak self] js in
            DispatchQueue.main.async {
                MainActor.assumeIsolated { _ = self?.web.evaluateJavaScript("window.__audioIn && window.__audioIn(" + js + ")", completionHandler: nil) }
            }
        }

        web.loadFileURL(webDir.appendingPathComponent("index.html"), allowingReadAccessTo: webDir)

        status = NSStatusBar.system.statusItem(withLength: NSStatusItem.variableLength)
        status.button?.title = "\u{266B}"
        rebuildMenu()

        // Option-Command-L show/hide, Option-Command-R record; Control-Option-Command for the rest
        hotKeyAction = { [weak self] id in
            MainActor.assumeIsolated {
                guard let self = self else { return }
                switch id {
                case 1: self.toggle()
                case 2: self.toggleRecord()
                case 3: self.nextDisplay()
                case 4: self.toggleMini()
                case 5: self.snapshot()
                case 6: self.playPause()
                case 7: self.nextTrack()
                case 8: self.prevTrack()
                default: break
                }
            }
        }
        let mods = UInt32(cmdKey | optionKey)
        let hyper = UInt32(cmdKey | optionKey | controlKey)
        installHotKeys([(1, UInt32(kVK_ANSI_L), mods), (2, UInt32(kVK_ANSI_R), mods), (3, UInt32(kVK_ANSI_D), hyper), (4, UInt32(kVK_ANSI_M), hyper), (5, UInt32(kVK_ANSI_S), hyper), (6, UInt32(kVK_ANSI_P), hyper), (7, UInt32(kVK_RightArrow), hyper), (8, UInt32(kVK_LeftArrow), hyper)])
        autoTimer = Timer.scheduledTimer(withTimeInterval: 4, repeats: true) { [weak self] _ in
            MainActor.assumeIsolated { self?.checkAuto() }
        }

        powerTimer = Timer.scheduledTimer(withTimeInterval: 30, repeats: true) { [weak self] _ in
            MainActor.assumeIsolated { self?.pushPower() }
        }
        NotificationCenter.default.addObserver(forName: NSApplication.didChangeScreenParametersNotification, object: nil, queue: .main) { [weak self] _ in
            MainActor.assumeIsolated { if self?.shown == true { self?.place() }; self?.rebuildMenu() }
        }
        // the players say by themselves when something begins, ends or changes, so the page does not have to wait for its next look
        for player in ["com.spotify.client.PlaybackStateChanged", "com.apple.Music.playerInfo"] {
            DistributedNotificationCenter.default().addObserver(forName: Notification.Name(player), object: nil, queue: .main) { [weak self] _ in
                MainActor.assumeIsolated { _ = self?.web.evaluateJavaScript("window.__nowSoon && window.__nowSoon()", completionHandler: nil) }
            }
        }
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.8) { [weak self] in
            // (after an update that came while it was hidden, it stays hidden)
            if CommandLine.arguments.contains("--quiet") { return }
            MainActor.assumeIsolated { self?.show() }
        }
    }

    let webDir = Bundle.main.resourceURL?.appendingPathComponent("web") ?? URL(fileURLWithPath: ".")

    // Only the app's own page is shown in this window. Links to the web open in the browser.
    func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction) async -> WKNavigationActionPolicy {
        guard let url = navigationAction.request.url else { return .cancel }
        if let f = navigationAction.targetFrame, !f.isMainFrame { return .allow }
        if url.isFileURL && url.standardizedFileURL.path.hasPrefix(webDir.standardizedFileURL.path + "/") { return .allow }
        openOutside(url)
        return .cancel
    }

    func webView(_ webView: WKWebView, createWebViewWith configuration: WKWebViewConfiguration, for navigationAction: WKNavigationAction, windowFeatures: WKWindowFeatures) -> WKWebView? {
        if let url = navigationAction.request.url { openOutside(url) }
        return nil
    }

    func openOutside(_ url: URL) {
        if url.scheme == "https" || url.scheme == "http" { NSWorkspace.shared.open(url) }
    }

    // "Add a mod" and "Add files" in the page
    func webView(_ webView: WKWebView, runOpenPanelWith parameters: WKOpenPanelParameters, initiatedByFrame frame: WKFrameInfo) async -> [URL]? {
        let p = NSOpenPanel()
        p.allowsMultipleSelection = parameters.allowsMultipleSelection
        p.canChooseDirectories = parameters.allowsDirectories
        p.canChooseFiles = true
        return p.runModal() == .OK ? p.urls : nil
    }

    // A pack was opened with a double click, or dropped on the icon: it goes into a folder where the page picks it up and asks
    func application(_ application: NSApplication, open urls: [URL]) {
        let fm = FileManager.default
        let box = fm.homeDirectoryForCurrentUser.appendingPathComponent("Library/Application Support/LyricsApp/Inbox")
        try? fm.createDirectory(at: box, withIntermediateDirectories: true)
        for u in urls where u.isFileURL && u.pathExtension.lowercased() == "lyrpack" {
            let stamp = String(Int(Date().timeIntervalSince1970 * 1000))
            try? fm.copyItem(at: u, to: box.appendingPathComponent(stamp + "-" + u.lastPathComponent))
        }
        guard window != nil else { return }
        if !shown { show() } else { NSApp.activate(ignoringOtherApps: true) }
        web.evaluateJavaScript("window.__inbox && window.__inbox()", completionHandler: nil)
    }

    @objc func openPack() {
        let p = NSOpenPanel()
        p.allowsMultipleSelection = true
        p.message = "Choose files that end in .lyrpack"
        if p.runModal() == .OK { application(NSApp, open: p.urls) }
    }

    // A finished pack lies in Downloads. From here it goes to whoever should have it
    func share(_ path: String) {
        let downloads = FileManager.default.homeDirectoryForCurrentUser.appendingPathComponent("Downloads").path + "/"
        guard path.hasPrefix(downloads), !path.contains("/../"), FileManager.default.fileExists(atPath: path) else { return }
        let picker = NSSharingServicePicker(items: [URL(fileURLWithPath: path)])
        picker.show(relativeTo: NSRect(x: web.bounds.midX, y: web.bounds.midY, width: 1, height: 1), of: web, preferredEdge: .minY)
    }

    // the page can be opened at one of its screens
    @objc func openPage(_ sender: NSMenuItem) {
        guard let page = sender.representedObject as? String else { return }
        if !shown { show() }
        web.evaluateJavaScript("window.__menu && window.__menu('" + page + "')", completionHandler: nil)
    }

    func applicationDockMenu(_ sender: NSApplication) -> NSMenu? {
        let m = NSMenu()
        m.addItem(withTitle: "Play or Pause", action: #selector(playPause), keyEquivalent: "")
        m.addItem(withTitle: "Next Song", action: #selector(nextTrack), keyEquivalent: "")
        m.addItem(withTitle: "Previous Song", action: #selector(prevTrack), keyEquivalent: "")
        m.addItem(.separator())
        m.addItem(withTitle: "Mini Player", action: #selector(toggleMini), keyEquivalent: "")
        for it in m.items { it.target = self }
        return m
    }

    func applicationShouldHandleReopen(_ sender: NSApplication, hasVisibleWindows flag: Bool) -> Bool {
        show()
        return true
    }

    func buildMainMenu() {
        let main = NSMenu()
        func menu(_ title: String) -> NSMenu {
            let item = NSMenuItem()
            let m = NSMenu(title: title)
            item.submenu = m
            main.addItem(item)
            return m
        }
        func page(_ m: NSMenu, _ title: String, _ name: String, _ key: String = "") {
            let it = m.addItem(withTitle: title, action: #selector(openPage(_:)), keyEquivalent: key)
            it.representedObject = name
        }

        let app = menu("Lyrics")
        app.addItem(withTitle: "About Lyrics", action: #selector(NSApplication.orderFrontStandardAboutPanel(_:)), keyEquivalent: "")
        app.addItem(.separator())
        app.addItem(withTitle: "Settings...", action: #selector(openSettings), keyEquivalent: ",")
        app.addItem(.separator())
        app.addItem(withTitle: "Hide Lyrics", action: #selector(NSApplication.hide(_:)), keyEquivalent: "h")
        let others = app.addItem(withTitle: "Hide Others", action: #selector(NSApplication.hideOtherApplications(_:)), keyEquivalent: "h")
        others.keyEquivalentModifierMask = [.command, .option]
        app.addItem(.separator())
        app.addItem(withTitle: "Quit Lyrics", action: #selector(NSApplication.terminate(_:)), keyEquivalent: "q")

        let file = menu("File")
        file.addItem(withTitle: "Add a Mod or a Song...", action: #selector(openPack), keyEquivalent: "o")
        page(file, "Songs to Share", "Songs")
        file.addItem(.separator())
        file.addItem(withTitle: "Save a Snapshot", action: #selector(snapshot), keyEquivalent: "")
        file.addItem(withTitle: "Open Clips Folder", action: #selector(openClips), keyEquivalent: "")
        file.addItem(.separator())
        file.addItem(withTitle: "Close Window", action: #selector(hideAction), keyEquivalent: "w")

        // without this menu, copy and paste would not work in the editor for mods
        let edit = menu("Edit")
        edit.addItem(withTitle: "Undo", action: Selector(("undo:")), keyEquivalent: "z")
        let redo = edit.addItem(withTitle: "Redo", action: Selector(("redo:")), keyEquivalent: "z")
        redo.keyEquivalentModifierMask = [.command, .shift]
        edit.addItem(.separator())
        edit.addItem(withTitle: "Cut", action: #selector(NSText.cut(_:)), keyEquivalent: "x")
        edit.addItem(withTitle: "Copy", action: #selector(NSText.copy(_:)), keyEquivalent: "c")
        edit.addItem(withTitle: "Paste", action: #selector(NSText.paste(_:)), keyEquivalent: "v")
        edit.addItem(withTitle: "Select All", action: #selector(NSText.selectAll(_:)), keyEquivalent: "a")

        let play = menu("Music")
        play.addItem(withTitle: "Play or Pause", action: #selector(playPause), keyEquivalent: "")
        play.addItem(withTitle: "Next Song", action: #selector(nextTrack), keyEquivalent: "")
        play.addItem(withTitle: "Previous Song", action: #selector(prevTrack), keyEquivalent: "")
        play.addItem(.separator())
        page(play, "Now Playing", "Now playing", "1")
        page(play, "Players", "Players")

        let view = menu("View")
        page(view, "Styles", "Styles", "2")
        page(view, "Games", "Games", "3")
        page(view, "Mods", "Mods", "4")
        view.addItem(.separator())
        let full = view.addItem(withTitle: "Toggle Full Screen", action: #selector(toggleFull), keyEquivalent: "f")
        full.keyEquivalentModifierMask = [.control, .command]
        view.addItem(withTitle: "Mini Player", action: #selector(toggleMini), keyEquivalent: "")
        view.addItem(withTitle: "Stay on Top", action: #selector(toggleOnTop), keyEquivalent: "")
        view.addItem(withTitle: "Next Display", action: #selector(nextDisplay), keyEquivalent: "")
        view.addItem(.separator())
        view.addItem(withTitle: "Reload", action: #selector(reloadShow), keyEquivalent: "")

        let win = menu("Window")
        win.addItem(withTitle: "Minimize", action: #selector(NSWindow.performMiniaturize(_:)), keyEquivalent: "m")
        NSApp.windowsMenu = win

        let help = menu("Help")
        page(help, "Lyrics Help", "Help", "?")
        NSApp.helpMenu = help
        NSApp.mainMenu = main
    }

    var screenName: String {
        get { UserDefaults.standard.string(forKey: "screen") ?? "" }
        set { UserDefaults.standard.set(newValue, forKey: "screen") }
    }

    var targetScreen: NSScreen {
        NSScreen.screens.first(where: { $0.localizedName == screenName }) ?? NSScreen.main ?? NSScreen.screens[0]
    }

    var windowed = UserDefaults.standard.bool(forKey: "windowed")

    func setButtons(_ on: Bool) {
        for b in [NSWindow.ButtonType.closeButton, .miniaturizeButton, .zoomButton] { window.standardWindowButton(b)?.isHidden = !on }
    }

    func savedFrame(_ key: String, minW: CGFloat) -> NSRect? {
        let r = NSRectFromString(UserDefaults.standard.string(forKey: key) ?? "")
        if r.width < minW || !NSScreen.screens.contains(where: { $0.frame.intersects(r) }) { return nil }
        return r
    }

    func place() {
        let v = targetScreen.visibleFrame
        let anim = window.isVisible
        if mini {
            var r = savedFrame("miniFrame", minW: 200)
            if r == nil {
                let w: CGFloat = min(640, v.width * 0.4), h = w * 9 / 16, pad: CGFloat = 18
                let x = corner % 2 == 0 ? v.maxX - w - pad : v.minX + pad
                let y = corner < 2 ? v.minY + pad : v.maxY - h - pad
                r = NSRect(x: x, y: y, width: w, height: h)
            }
            window.collectionBehavior = [.canJoinAllSpaces, .fullScreenAuxiliary]
            window.setFrame(r ?? v, display: true, animate: anim)
            window.level = .floating
            window.isMovable = true
            setButtons(true)
            dragBar.isHidden = false
        } else if windowed {
            var r = savedFrame("winFrame", minW: 400)
            if r == nil {
                let w = min(1280, v.width * 0.8), h = w * 9 / 16
                r = NSRect(x: v.midX - w / 2, y: v.midY - h / 2, width: w, height: h)
            }
            window.collectionBehavior = [.managed, .fullScreenNone]
            window.setFrame(r ?? v, display: true, animate: anim)
            window.level = onTop ? .floating : .normal
            window.isMovable = true
            setButtons(true)
            dragBar.isHidden = false
        } else {
            window.collectionBehavior = [.canJoinAllSpaces, .fullScreenAuxiliary]
            window.setFrame(targetScreen.frame, display: true, animate: anim)
            window.level = onTop ? .floating : .normal
            window.isMovable = false
            setButtons(false)
            dragBar.isHidden = true
        }
        web.evaluateJavaScript("window.__mode = '" + (mini ? "mini" : windowed ? "window" : "cover") + "'", completionHandler: nil)
    }

    func show() {
        place()
        shown = true
        if mini {
            NSApp.presentationOptions = []
            NSApp.setActivationPolicy(.accessory)
            window.orderFrontRegardless()
        } else {
            NSApp.setActivationPolicy(.regular)
            window.makeKeyAndOrderFront(nil)
            NSApp.activate(ignoringOtherApps: true)
            window.makeFirstResponder(web)
            NSApp.presentationOptions = (!windowed && targetScreen == NSScreen.screens.first) ? [.autoHideDock, .autoHideMenuBar] : []
        }
        NSCursor.setHiddenUntilMouseMoves(true)
        web.evaluateJavaScript("window.__show && window.__show()", completionHandler: nil)
        pushPower()
        startAudio()
        rebuildMenu()
    }

    @objc func toggleFull() {
        if mini { mini = false; UserDefaults.standard.set(false, forKey: "mini"); windowed = false } else { windowed.toggle() }
        UserDefaults.standard.set(windowed, forKey: "windowed")
        if shown { show() }
    }

    func saveFrame() {
        guard shown else { return }
        if mini { UserDefaults.standard.set(NSStringFromRect(window.frame), forKey: "miniFrame") }
        else if windowed { UserDefaults.standard.set(NSStringFromRect(window.frame), forKey: "winFrame") }
    }

    func windowDidMove(_ notification: Notification) { saveFrame() }
    func windowDidEndLiveResize(_ notification: Notification) { saveFrame() }
    func windowShouldClose(_ sender: NSWindow) -> Bool { hide(); return false }

    @objc func hideAction() { hide() }

    func hide() {
        guard shown else { return }
        shown = false
        web.evaluateJavaScript("window.__hide && window.__hide()", completionHandler: nil)
        window.orderOut(nil)
        NSApp.presentationOptions = []
        if !recorder.recording { audio.stop() }
        rebuildMenu()
    }

    @objc func toggle() { shown ? hide() : show() }

    func startAudio() {
        guard audioWanted, !audio.running else { return }
        Task { @MainActor in
            do { try await self.audio.start(); self.audioError = "" } catch {
                self.audioError = "needs permission"
                self.rebuildMenu()
            }
        }
    }

    @objc func toggleAudio() {
        audioWanted.toggle()
        UserDefaults.standard.set(audioWanted, forKey: "audioSync")
        if audioWanted { if shown { startAudio() } } else { audio.stop() }
        rebuildMenu()
    }

    @objc func toggleOnTop() {
        onTop.toggle()
        UserDefaults.standard.set(onTop, forKey: "onTop")
        if shown { place() }
        rebuildMenu()
    }

    @objc func pickScreen(_ sender: NSMenuItem) {
        screenName = sender.title
        if shown { show() }
        rebuildMenu()
    }

    @objc func nextDisplay() {
        let s = NSScreen.screens
        guard s.count > 1 else { return }
        let i = s.firstIndex(of: targetScreen) ?? 0
        screenName = s[(i + 1) % s.count].localizedName
        show()
    }

    @objc func toggleRecord() {
        Task { @MainActor in
            if self.recorder.recording {
                let u = await self.recorder.stop()
                if !self.shown { self.audio.stop() }
                self.status.button?.title = "\u{266B}"
                self.rebuildMenu()
                if let u = u { DispatchQueue.main.asyncAfter(deadline: .now() + 0.8) { NSWorkspace.shared.activateFileViewerSelecting([u]) } }
            } else {
                if !self.shown { self.show() }
                do {
                    try await self.recorder.start(screen: self.targetScreen)
                    self.status.button?.title = "\u{25CF} \u{266B}"
                } catch {
                    self.audioError = "needs permission"
                }
                self.rebuildMenu()
            }
        }
    }

    @objc func toggleMini() {
        mini.toggle()
        UserDefaults.standard.set(mini, forKey: "mini")
        if shown { NSApp.presentationOptions = []; show() } else { show() }
    }

    @objc func nextCorner() {
        corner = (corner + 1) % 4
        UserDefaults.standard.set(corner, forKey: "corner")
        UserDefaults.standard.removeObject(forKey: "miniFrame")
        if mini && shown { place() }
    }

    @objc func playPause() { runBridge.np.control("playpause") }
    @objc func nextTrack() { runBridge.np.control("next track") }
    @objc func prevTrack() { runBridge.np.control("previous track") }

    @objc func toggleAutoShow() {
        autoShow.toggle()
        UserDefaults.standard.set(autoShow, forKey: "autoShow")
    }

    func checkAuto() {
        guard autoShow, !shown else { wasPlaying = runBridge.np.playing; return }
        let np = runBridge.np
        np.queue.async {
            _ = np.poll()
            let now = np.playing
            DispatchQueue.main.async {
                MainActor.assumeIsolated {
                    if now && !self.wasPlaying && !self.shown { self.show() }
                    self.wasPlaying = now
                }
            }
        }
    }

    var loginOn: Bool { SMAppService.mainApp.status == .enabled }

    @objc func toggleLogin() {
        if loginOn { try? SMAppService.mainApp.unregister() } else { try? SMAppService.mainApp.register() }
    }

    @objc func snapshot() {
        guard shown else { return }
        web.takeSnapshot(with: nil) { image, _ in
            guard let image = image, let tiff = image.tiffRepresentation, let rep = NSBitmapImageRep(data: tiff),
                  let png = rep.representation(using: .png, properties: [:]) else { return }
            let dir = FileManager.default.homeDirectoryForCurrentUser.appendingPathComponent("Movies/Lyrics Clips")
            try? FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
            let f = DateFormatter()
            f.dateFormat = "yyyy-MM-dd HH.mm.ss"
            let u = dir.appendingPathComponent("Lyrics Still \(f.string(from: Date())).png")
            if (try? png.write(to: u)) != nil { NSSound(named: "Tink")?.play() }
        }
    }

    @objc func openClips() {
        let dir = FileManager.default.homeDirectoryForCurrentUser.appendingPathComponent("Movies/Lyrics Clips")
        try? FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
        NSWorkspace.shared.open(dir)
    }

    @objc func openPrivacy() {
        if let u = URL(string: "x-apple.systempreferences:com.apple.preference.security?Privacy_AudioCapture") { NSWorkspace.shared.open(u) }
    }

    @objc func reloadShow() { web.reload() }

    func pushPower() {
        var ac = true
        if let info = IOPSCopyPowerSourcesInfo()?.takeRetainedValue(), let t = IOPSGetProvidingPowerSourceType(info)?.takeUnretainedValue() {
            ac = (t as String) == "AC Power"
        }
        web.evaluateJavaScript("window.__power && window.__power(" + (ac ? "true" : "false") + ")", completionHandler: nil)
    }

    // tells the page what this window can do and what is switched on, for the settings in the show
    func pushState() {
        let o: [String: Any] = [
            "full": !windowed && !mini, "mini": mini, "onTop": onTop, "autoShow": autoShow, "login": loginOn,
            "audio": audioWanted, "audioError": audioError, "displays": NSScreen.screens.count, "recording": recorder.recording,
        ]
        web.evaluateJavaScript("window.__shell && window.__shell(" + json(o) + ")", completionHandler: nil)
    }

    @objc func openSettings() {
        if !shown { show() }
        web.evaluateJavaScript("window.__menu && window.__menu('Settings')", completionHandler: nil)
    }

    func rebuildMenu() {
        pushState()
        if status.menu == nil {
            let m = NSMenu()
            m.delegate = self
            status.menu = m
        }
    }

    func menuNeedsUpdate(_ menu: NSMenu) {
        fill(menu)
    }

    func fill(_ m: NSMenu) {
        m.removeAllItems()
        let info = runBridge.np.info
        if !info.isEmpty {
            let bpm = audio.running && audio.currentBPM > 0 ? String(format: "  \u{00B7}  %.0f BPM", audio.currentBPM) : ""
            let it = m.addItem(withTitle: info + bpm, action: nil, keyEquivalent: "")
            it.isEnabled = false
            let pp = m.addItem(withTitle: "Play / Pause", action: #selector(playPause), keyEquivalent: "p")
            pp.keyEquivalentModifierMask = [.control, .command, .option]
            m.addItem(withTitle: "Next Track", action: #selector(nextTrack), keyEquivalent: "")
            m.addItem(withTitle: "Previous Track", action: #selector(prevTrack), keyEquivalent: "")
            m.addItem(.separator())
        }
        let t = m.addItem(withTitle: shown ? "Hide Lyrics" : "Show Lyrics", action: #selector(toggle), keyEquivalent: "l")
        t.keyEquivalentModifierMask = [.command, .option]
        let fsm = m.addItem(withTitle: "Full Screen", action: #selector(toggleFull), keyEquivalent: "f")
        fsm.keyEquivalentModifierMask = [.control, .command]
        fsm.state = (!windowed && !mini) ? .on : .off
        let mi = m.addItem(withTitle: "Mini Player", action: #selector(toggleMini), keyEquivalent: "m")
        mi.keyEquivalentModifierMask = [.control, .command, .option]
        mi.state = mini ? .on : .off
        if mini { m.addItem(withTitle: "Move Mini Player to Next Corner", action: #selector(nextCorner), keyEquivalent: "") }
        let r = m.addItem(withTitle: recorder.recording ? "Stop Recording" : "Record Clip", action: #selector(toggleRecord), keyEquivalent: "r")
        r.keyEquivalentModifierMask = [.command, .option]
        let sn = m.addItem(withTitle: "Save Snapshot", action: #selector(snapshot), keyEquivalent: "s")
        sn.keyEquivalentModifierMask = [.control, .command, .option]
        m.addItem(.separator())
        let d = NSMenuItem(title: "Display", action: nil, keyEquivalent: "")
        let dm = NSMenu()
        for s in NSScreen.screens {
            let it = dm.addItem(withTitle: s.localizedName, action: #selector(pickScreen(_:)), keyEquivalent: "")
            it.target = self
            it.state = s == targetScreen ? .on : .off
        }
        let nx = dm.addItem(withTitle: "Next Display", action: #selector(nextDisplay), keyEquivalent: "d")
        nx.keyEquivalentModifierMask = [.control, .command, .option]
        nx.target = self
        d.submenu = dm
        m.addItem(d)
        let a = m.addItem(withTitle: audioError.isEmpty ? "Live Beat Sync" : "Live Beat Sync (" + audioError + ")", action: #selector(toggleAudio), keyEquivalent: "")
        a.state = audioWanted ? .on : .off
        let o = m.addItem(withTitle: "Stay On Top", action: #selector(toggleOnTop), keyEquivalent: "")
        o.state = onTop ? .on : .off
        let au = m.addItem(withTitle: "Open When Music Starts", action: #selector(toggleAutoShow), keyEquivalent: "")
        au.state = autoShow ? .on : .off
        let lg = m.addItem(withTitle: "Open at Login", action: #selector(toggleLogin), keyEquivalent: "")
        lg.state = loginOn ? .on : .off
        if !audioError.isEmpty { m.addItem(withTitle: "Open Privacy Settings...", action: #selector(openPrivacy), keyEquivalent: "") }
        m.addItem(withTitle: "Open Clips Folder", action: #selector(openClips), keyEquivalent: "")
        m.addItem(withTitle: "Settings...", action: #selector(openSettings), keyEquivalent: ",")
        m.addItem(withTitle: "Reload Show", action: #selector(reloadShow), keyEquivalent: "")
        m.addItem(.separator())
        m.addItem(withTitle: "Quit Lyrics", action: #selector(NSApplication.terminate(_:)), keyEquivalent: "q")
        for it in m.items where it.target == nil && it.action != #selector(NSApplication.terminate(_:)) && it.action != nil { it.target = self }
    }
}

MainActor.assumeIsolated {
    let app = NSApplication.shared
    let delegate = AppDelegate()
    app.delegate = delegate
    app.setActivationPolicy(.regular)
    app.run()
}
