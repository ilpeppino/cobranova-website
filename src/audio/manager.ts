import type { CinematicScene } from "@/config/cinematic";
import { soundAsset, soundCues, type SoundCue, type SoundFiles } from "./manifest";

export type AudioStatus = "locked" | "missing" | "ready" | "blocked";

export class CinematicAudioManager {
  private context: AudioContext | null = null;
  private gain: GainNode | null = null;
  private readonly controller = new AbortController();
  private readonly buffers = new Map<SoundCue, Promise<AudioBuffer | null>>();
  private readonly playing = new Map<SoundCue, AudioBufferSourceNode>();
  private readonly pending = new Map<SoundCue, symbol>();
  private readonly consumed = new Set<SoundCue>();
  private enabled = false;
  private scene: CinematicScene = "navigation";

  status: AudioStatus = "locked";

  constructor(private readonly files: SoundFiles, private readonly onStatus: (status: AudioStatus) => void) {}

  private report(status: AudioStatus) {
    if (this.status === status) return;
    this.status = status;
    this.onStatus(status);
  }

  async unlock() {
    if (!this.enabled || this.controller.signal.aborted || this.status === "missing" || this.context?.state === "running") return;
    if (!soundCues.some((cue) => this.files[cue])) {
      this.report("missing");
      return;
    }

    try {
      if (!this.context) {
        this.context = new AudioContext();
        this.gain = this.context.createGain();
        this.gain.connect(this.context.destination);
      }
      if (this.context.state !== "running") await this.context.resume();
      if (this.controller.signal.aborted) return;
      this.report(this.context.state === "running" ? "ready" : "blocked");
      this.sync();
    } catch {
      if (!this.controller.signal.aborted) this.report("blocked");
    }
  }

  private volume = 1;

  update(enabled: boolean, volume: number, scene: CinematicScene, newSession: boolean) {
    if (newSession || scene === "navigation") this.consumed.clear();
    this.enabled = enabled;
    this.volume = volume;
    this.scene = scene;
    this.sync();
  }

  private sync() {
    if (this.gain && this.context) {
      this.gain.gain.setTargetAtTime(this.enabled ? this.volume : 0, this.context.currentTime, 0.025);
    }
    for (const cue of soundCues) {
      const asset = soundAsset(cue);
      const file = this.files[cue];
      const active = this.enabled && this.scene !== "navigation" && asset.scenes.includes(this.scene);
      if (!active) {
        this.pending.delete(cue);
        this.playing.get(cue)?.stop();
        this.playing.delete(cue);
      } else if (this.status === "ready" && file && !this.playing.has(cue) &&
        !this.pending.has(cue) && (asset.loop || !this.consumed.has(cue))) {
        void this.play(cue, file, Boolean(asset.loop));
      }
    }
  }

  private async play(cue: SoundCue, file: string, loop: boolean) {
    const context = this.context;
    if (!context || !this.gain) return;

    const ticket = Symbol();
    this.pending.set(cue, ticket);
    let load = this.buffers.get(cue);
    if (!load) {
      load = fetch(file, { signal: this.controller.signal })
        .then(async (response) => response.ok ? context.decodeAudioData(await response.arrayBuffer()) : null)
        .catch(() => null);
      this.buffers.set(cue, load);
    }

    const buffer = await load;
    if (this.controller.signal.aborted || this.pending.get(cue) !== ticket) return;
    this.pending.delete(cue);
    if (!buffer) return;

    const source = context.createBufferSource();
    source.buffer = buffer;
    source.loop = loop;
    source.connect(this.gain);
    source.onended = () => {
      source.disconnect();
      if (this.playing.get(cue) === source) this.playing.delete(cue);
    };
    this.playing.set(cue, source);
    if (!loop) this.consumed.add(cue);
    source.start();
  }

  dispose() {
    this.controller.abort();
    this.pending.clear();
    for (const source of this.playing.values()) source.stop();
    this.playing.clear();
    this.buffers.clear();
    this.gain?.disconnect();
    void this.context?.close().catch(() => {});
  }
}
