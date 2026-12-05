import { REST_SHADE_FIRST, REST_SHADE_LAST } from "./config";

// Shades of the brand blue for tapped dots. Pure, so they can be tested.

// The brand blue (blue-500) as red, green and blue, from 0 to 255.
const BRAND_BLUE = [59, 130, 246] as const;

/**
 * How deep a tapped dot's resting blue is, from 0 (white) to 1 (full blue). `index` is the dot's place in
 * the sequence (0 is the first) and `total` how many dots that turn covers, including the one still to be
 * added. The first dot rests at REST_SHADE_FIRST, the last at REST_SHADE_LAST, evenly in between, so a
 * long sequence still has every tapped dot clearly tinted, only closer together in shade.
 */
export function restShade(index: number, total: number): number {
    if (total <= 1) return REST_SHADE_LAST;
    const position = Math.min(Math.max(index / (total - 1), 0), 1);
    return REST_SHADE_FIRST + (REST_SHADE_LAST - REST_SHADE_FIRST) * position;
}

/** The colour of a dot at `shade` (0 to 1): white mixed with the brand blue. */
export function shadeColor(shade: number): string {
    const amount = Math.min(Math.max(shade, 0), 1);
    const [r, g, b] = BRAND_BLUE.map((full) => Math.round(255 - amount * (255 - full)));
    return `rgb(${r} ${g} ${b})`;
}