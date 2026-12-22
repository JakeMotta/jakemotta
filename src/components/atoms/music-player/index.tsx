import React, { useRef, useEffect } from 'react';
import { isStreamed } from '../../../common/music';
import { useAudioStore } from '../../../store/audio';
import { useListenAlongStore } from '../../../store/listen-along';
import { audioLevels, setAwake } from './levels';

import './index.scss';

export { audioLevels } from './levels';

// A frequency band whose level is normalized against the range the current track actually uses,
// so quiet and loud masters both swing the visualizer from rest to full.
interface Band {
    fromHz: number;
    toHz: number;
    // Seconds for the level to rise / fall, and the smallest range we'll stretch to full scale
    attack: number;
    release: number;
    minRange: number;
    floor: number;
    ceiling: number;
    level: number;
}

const createBands = () => ({
    // Kick and bass: the punch of the vignette
    lows: { fromHz: 30, toHz: 150, attack: 0.02, release: 0.22, minRange: 0.12, floor: 0, ceiling: 0, level: 0 } as Band,
    // Hats, cymbals, vocal air: the shimmer on the rim
    highs: { fromHz: 4000, toHz: 12000, attack: 0.015, release: 0.12, minRange: 0.08, floor: 0, ceiling: 0, level: 0 } as Band,
});

// How fast the adaptive range forgets: the floor creeps up toward the signal, the ceiling sinks toward it
const FLOOR_RISE_SECONDS = 2.5;
const CEILING_FALL_SECONDS = 4;

// Once the music has stopped and the ranges have sunk to nothing (about half a minute), the loop rests: there's nothing left to move
const SETTLED = 0.001;
const settled = ({ ceiling, level }: Band) => ceiling < SETTLED && level < SETTLED;

const ease = (dt: number, seconds: number) => 1 - Math.exp(-dt / seconds);

const updateBand = (band: Band, data: Uint8Array, hzPerBin: number, dt: number) => {
    const from = Math.max(1, Math.floor(band.fromHz / hzPerBin));
    const to = Math.min(data.length - 1, Math.ceil(band.toHz / hzPerBin));
    let sum = 0;
    for (let i = from; i <= to; i++) sum += data[i];
    const raw = sum / (to - from + 1) / 255;

    // Track the quietest and loudest the band has been lately: snap outward, drift back in slowly
    band.floor = raw < band.floor ? raw : band.floor + (raw - band.floor) * ease(dt, FLOOR_RISE_SECONDS);
    band.ceiling = raw > band.ceiling ? raw : band.ceiling + (raw - band.ceiling) * ease(dt, CEILING_FALL_SECONDS);

    const range = Math.max(band.ceiling - band.floor, band.minRange);
    const normalized = Math.min(Math.max((raw - band.floor) / range, 0), 1);
    // Squaring keeps the troughs calm so the peaks stand out
    const target = normalized * normalized;

    band.level += (target - band.level) * ease(dt, target > band.level ? band.attack : band.release);
    return band.level;
};

/**
 * Owns the site's one <audio> element and the vignette visualizer. It has no buttons of its own:
 * every control (the board's Now Playing tile, the library, the mini players) drives the element
 * through the audio store, where this registers it. Songs from YouTube play in atoms/youtube-player
 * instead, whose cross-origin frame the analyser can't hear, so the vignette rests through them.
 */
// Stretches a full-screen layer so its edges sit `px` past the screen's on every side, and fades it to `opacity`
const pushOut = (layer: HTMLElement, px: number, opacity: number) => {
    layer.style.transform = `scale(${(1 + (2 * px) / window.innerWidth).toFixed(4)}, ${(1 + (2 * px) / window.innerHeight).toFixed(4)})`;
    layer.style.opacity = String(opacity);
};

export const MusicPlayer = () => {
    const audioUrl = useAudioStore((store) => store.audioUrl);
    const playNext = useAudioStore((store) => store.playNext);
    // The visitor's own tab sound, shared during listen-along (atoms/listen-along), or null
    const capture = useListenAlongStore((store) => store.capture);
    const audioRef = useRef<HTMLAudioElement>(null);
    const audioContext = useRef<AudioContext | null>(null);
    const analyzerNode = useRef<AnalyserNode | null>(null);
    const animationFrame = useRef<number | null>(null);
    // Starts the analyser loop again after it has rested; set once the audio graph is built
    const wake = useRef<() => void>(() => {});
    const capturing = useRef(false);
    const bands = useRef(createBands());
    const vignetteRef = useRef<HTMLDivElement>(null);
    const rimRef = useRef<HTMLDivElement>(null);

    // Hand the element to the store, and tear the audio graph down on unmount
    useEffect(() => {
        const element = audioRef.current;
        if (element) element.volume = useAudioStore.getState().volume;
        useAudioStore.setState({ audioElement: element });
        return () => {
            if (animationFrame.current) cancelAnimationFrame(animationFrame.current);
            animationFrame.current = null;
            setAwake(false);
            audioContext.current?.close();
            audioContext.current = null;
            analyzerNode.current = null;
            useAudioStore.setState({ audioElement: null, audioContext: null });
        };
    }, []);

    // A project framed by the viewer that makes its own sound (the Ambii Business demos) posts
    // this when it starts, so the site's track pauses instead of playing over it
    useEffect(() => {
        const onMessage = (event: MessageEvent) => {
            if (event.origin === window.location.origin && event.data?.type === 'jakemotta:media-playing') useAudioStore.getState().media()?.pause();
        };
        window.addEventListener('message', onMessage);
        return () => window.removeEventListener('message', onMessage);
    }, []);

    // The <audio> element can only ever feed one MediaElementAudioSourceNode, so the graph is
    // built once on the first track and reused for every track after it.
    const ensureAudioGraph = () => {
        if (audioContext.current || !audioRef.current) return;

        const context = new AudioContext();
        const analyzer = context.createAnalyser();
        // 2048 gives ~23Hz bins, enough to keep the kick separate from the bass line
        analyzer.fftSize = 2048;
        // Light smoothing so transients survive; the bands do their own attack/release
        analyzer.smoothingTimeConstant = 0.5;
        analyzer.minDecibels = -90;
        analyzer.maxDecibels = -10;

        // The track goes to the speakers, and the analyser listens beside them rather than in front,
        // so a second input (the listen-along capture below) can feed it without reaching the speakers
        const source = context.createMediaElementSource(audioRef.current);
        source.connect(context.destination);
        source.connect(analyzer);

        audioContext.current = context;
        analyzerNode.current = analyzer;
        useAudioStore.setState({ audioContext: context });

        const data = new Uint8Array(analyzer.frequencyBinCount);
        const hzPerBin = context.sampleRate / analyzer.fftSize;
        let lastTime = performance.now();
        let shown = '';

        const analyze = (now: number) => {
            animationFrame.current = requestAnimationFrame(analyze);
            const vignette = vignetteRef.current;
            const rim = rimRef.current;
            if (!analyzerNode.current || !vignette || !rim) return;

            // Clamp so a backgrounded tab doesn't jump the envelopes when it comes back
            const dt = Math.min(Math.max(now - lastTime, 0) / 1000, 0.1);
            lastTime = now;

            analyzerNode.current.getByteFrequencyData(data);
            const lows = updateBand(bands.current.lows, data, hzPerBin, dt);
            const highs = updateBand(bands.current.highs, data, hzPerBin, dt);
            audioLevels.lows = lows;
            audioLevels.highs = highs;

            // Lows push the dark vignette in; highs flicker a tighter dark rim on top of it. Each is a layer
            // with its shadow painted once, at full strength: stretching it past the screen's edges and
            // fading it is all the compositor's work, so nothing repaints as the music plays.
            const low = Math.round(lows * 100) / 100;
            const high = Math.round(highs * 100) / 100;
            const key = `${low}|${high}`;
            if (key === shown) {
                if (audioRef.current?.paused && !capturing.current && settled(bands.current.lows) && settled(bands.current.highs)) {
                    cancelAnimationFrame(animationFrame.current);
                    animationFrame.current = null;
                    audioLevels.lows = 0;
                    audioLevels.highs = 0;
                    setAwake(false);
                }
                return;
            }
            shown = key;
            // Faded in on a curve, so the quieter beats still show, as they did when the shadow itself grew
            pushOut(vignette, 24 * (1 - low), Math.sqrt(low));
            pushOut(rim, 8 * (1 - high), high);
        };

        wake.current = () => {
            if (animationFrame.current !== null) return;
            lastTime = performance.now();
            animationFrame.current = requestAnimationFrame(analyze);
            setAwake(true);
        };
        wake.current();
    };

    // While the visitor shares this tab's sound during listen-along, the vignette follows the YouTube
    // player. The capture only ever reaches the analyser: the tab is already playing it out loud.
    useEffect(() => {
        if (!capture) return;
        ensureAudioGraph();
        const context = audioContext.current;
        const analyzer = analyzerNode.current;
        if (!context || !analyzer) return;

        context.resume().catch(() => {});
        const input = context.createMediaStreamSource(capture);
        input.connect(analyzer);
        capturing.current = true;
        wake.current();
        bands.current = createBands();

        return () => {
            input.disconnect();
            capturing.current = false;
            bands.current = createBands();
        };
    }, [capture]);

    // Effect to handle audio URL changes
    useEffect(() => {
        if (!audioRef.current || !audioUrl) return;
        // A song from YouTube plays in atoms/youtube-player; this element just stops
        if (isStreamed(audioUrl)) {
            audioRef.current.pause();
            return;
        }

        ensureAudioGraph();
        // Each track learns its own range from scratch
        bands.current = createBands();

        // Load and play the new audio
        audioRef.current.load();

        const handleCanPlay = async () => {
            try {
                if (audioContext.current?.state === 'suspended') {
                    await audioContext.current.resume();
                }
                await audioRef.current?.play();
            } catch (error) {
                console.error('Error playing audio:', error);
            }
        };

        const audio = audioRef.current;
        audio.addEventListener('canplay', handleCanPlay, { once: true });

        return () => {
            audio.removeEventListener('canplay', handleCanPlay);
        };
    }, [audioUrl]);

    return (
        <>
            {/* Visualizer */}
            <div className="audio-visualizer">
                <div ref={vignetteRef} className="audio-visualizer__vignette" />
                <div ref={rimRef} className="audio-visualizer__rim" />
            </div>

            <audio
                ref={audioRef}
                src={isStreamed(audioUrl) ? undefined : audioUrl}
                // Only while it's this element's turn: the pause as a YouTube song takes over arrives after that song has started
                onPlay={() => {
                    wake.current();
                    if (!isStreamed(useAudioStore.getState().audioUrl)) useAudioStore.setState({ isPlaying: true });
                }}
                onPause={() => !isStreamed(useAudioStore.getState().audioUrl) && useAudioStore.setState({ isPlaying: false })}
                onEnded={() => !isStreamed(useAudioStore.getState().audioUrl) && playNext()}
            />
        </>
    );
};
