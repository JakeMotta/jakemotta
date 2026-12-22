/**
 * The current track's band levels, 0 at rest to 1 at full, written by the MusicPlayer's analyser loop
 * every frame. Small visualizers (the eq bars) read them in their own animation loops, so per-frame
 * values never pass through React state.
 */
export const audioLevels = { lows: 0, highs: 0 };

/**
 * Whether the analyser loop is running. It rests once the music has been stopped long enough for everything it
 * measures to settle, and the loops that read `audioLevels` rest with it; `onWake` tells them it's back.
 */
export const analyser = { awake: false };
const wakers = new Set<() => void>();
export const onWake = (run: () => void) => {
    wakers.add(run);
    return () => {
        wakers.delete(run);
    };
};
export const setAwake = (awake: boolean) => {
    if (analyser.awake === awake) return;
    analyser.awake = awake;
    if (awake) wakers.forEach((run) => run());
};
