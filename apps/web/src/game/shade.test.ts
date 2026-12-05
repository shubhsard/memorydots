import { describe, expect, test } from "vitest";
import { REST_SHADE_FIRST, REST_SHADE_LAST } from "./config";
import { restShade, shadeColor } from "./shade";

describe("restShade", () => {
    test("the first dot rests at the lowest shade and the newest at the highest", () => {
        expect(restShade(0, 4)).toBe(REST_SHADE_FIRST);
        expect(restShade(3, 4)).toBe(REST_SHADE_LAST);
    });

    test("the shades in between are evenly spaced and grow with the dot's place", () => {
        const shades = [0, 1, 2, 3].map((i) => restShade(i, 4));
        const steps = shades.slice(1).map((s, i) => s - shades[i]);
        expect(steps.every((step) => step > 0)).toBe(true);
        expect(Math.max(...steps) - Math.min(...steps)).toBeLessThan(1e-9);
    });

    test("a turn with a single dot rests at the highest shade", () => {
        expect(restShade(0, 1)).toBe(REST_SHADE_LAST);
    });

    test("a tapped dot never looks untapped, however long the sequence", () => {
        for (let total = 1; total <= 26; total++) {
            for (let index = 0; index < total; index++) {
                const shade = restShade(index, total);
                expect(shade).toBeGreaterThanOrEqual(REST_SHADE_FIRST);
                expect(shade).toBeLessThanOrEqual(REST_SHADE_LAST);
            }
        }
    });

    test("an index outside the turn is kept within the range", () => {
        expect(restShade(-3, 4)).toBe(REST_SHADE_FIRST);
        expect(restShade(9, 4)).toBe(REST_SHADE_LAST);
    });
});

describe("shadeColor", () => {
    test("0 is white and 1 is the brand blue", () => {
        expect(shadeColor(0)).toBe("rgb(255 255 255)");
        expect(shadeColor(1)).toBe("rgb(59 130 246)");
    });

    test("in between it is white mixed with the brand blue", () => {
        expect(shadeColor(0.5)).toBe("rgb(157 193 251)");
    });

    test("a value outside 0 to 1 is kept within the range", () => {
        expect(shadeColor(-1)).toBe("rgb(255 255 255)");
        expect(shadeColor(2)).toBe("rgb(59 130 246)");
    });
});