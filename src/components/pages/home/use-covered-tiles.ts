import { RefObject, useLayoutEffect } from 'react';

// How often to look whether the overlay has finished opening
const CHECK_MS = 200;
// How far inside the panel a tile's edges must be, both sides of a corner together, to be clear of the panel's rounder corner
const CORNER = 3;
// The waiting board's tiles are blurred, which spreads what's in them a little past their edges
const BLUR = 5;

const moving = (element: Element) => element.getAnimations().some((animation) => animation.playState === 'running');

/**
 * Lets the browser skip what's inside the tiles an open overlay hides. The overlay's panel is opaque and covers the
 * board all but its margin, yet every step of the hue restyled and repainted the tiles under it, which cost more than
 * the overlay did (docs/performance.md). A tile is marked `data-covered` only once the overlay has finished opening and
 * the tile is wholly under the panel, and unmarked before the next paint when the overlay closes or changes, so nothing
 * that can be seen ever changes. The tiles stay mounted, keep their size and scroll, and their hue catches up at once.
 */
export const useCoveredTiles = (boardRef: RefObject<HTMLElement | null>, overlayOpen: boolean, waiting: boolean, pathname: string) => {
    useLayoutEffect(() => {
        const board = boardRef.current;
        if (!board || !overlayOpen) return;
        let timer: number | undefined;

        const uncover = () => {
            board.querySelectorAll('[data-covered]').forEach((tile) => tile.removeAttribute('data-covered'));
            board.style.gridTemplateRows = '';
        };

        const cover = () => {
            const panel = document.querySelector('.bento-overlay__panel');
            // Its chunk may still be loading, and the board shows through while it pops open
            if (!panel || moving(panel) || moving(board)) {
                timer = window.setTimeout(cover, CHECK_MS);
                return;
            }
            const over = panel.getBoundingClientRect();
            const fullScreen = over.left <= 0 && over.top <= 0 && over.right >= window.innerWidth && over.bottom >= window.innerHeight;
            const edge = waiting ? BLUR : 0;
            const covered = Array.from(board.querySelectorAll('.tile')).filter((tile) => {
                if (fullScreen) return true;
                const box = tile.getBoundingClientRect();
                const x = Math.min(box.left - over.left, over.right - box.right);
                const y = Math.min(box.top - over.top, over.bottom - box.bottom);
                return x >= edge && y >= edge && x + y >= CORNER;
            });
            // On a tablet and a phone the rows are as tall as what's in them, so hold them where they are
            board.style.gridTemplateRows = getComputedStyle(board).gridTemplateRows;
            covered.forEach((tile) => tile.setAttribute('data-covered', ''));
        };

        const again = () => {
            window.clearTimeout(timer);
            uncover();
            timer = window.setTimeout(cover, CHECK_MS);
        };

        timer = window.setTimeout(cover, CHECK_MS);
        window.addEventListener('resize', again);
        return () => {
            window.clearTimeout(timer);
            window.removeEventListener('resize', again);
            uncover();
        };
    }, [boardRef, overlayOpen, waiting, pathname]);
};
