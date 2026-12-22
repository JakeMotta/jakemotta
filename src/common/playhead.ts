import { useAudioStore } from '../store/audio';

// How often a paused song's position is looked at, for a change nothing announced
const PAUSED_CHECK_MS = 250;

/**
 * Runs `draw` for something that shows how far into the song it is: every frame while the song plays, and hardly ever
 * while it's paused, since a page that asks for frames it has nothing to draw in keeps the browser busy
 * (docs/performance.md). Playing, changing songs and seeking all draw on the next frame. Returns what stops it.
 */
export const followPlayhead = (draw: () => void) => {
    let frame = 0;
    let timer: number | undefined;

    const tick = () => {
        draw();
        const media = useAudioStore.getState().media();
        if (media && !media.paused) frame = requestAnimationFrame(tick);
        else timer = window.setTimeout(wake, PAUSED_CHECK_MS);
    };
    const wake = () => {
        window.clearTimeout(timer);
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(tick);
    };

    wake();
    const unsubscribe = useAudioStore.subscribe(wake);
    // Media events don't bubble, but they can be caught on the way down
    document.addEventListener('seeking', wake, true);
    return () => {
        window.clearTimeout(timer);
        cancelAnimationFrame(frame);
        unsubscribe();
        document.removeEventListener('seeking', wake, true);
    };
};
