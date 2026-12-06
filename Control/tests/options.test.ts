import { test } from "node:test";
import assert from "node:assert/strict";
import { buildOptions, ICON_ALIASES, parseIconConfig, readableTextOn, resolveIcon, usableColor } from "../ColorfulOptionset/options.ts";

test("resolveIcon maps new names and the original's Fluent v8 names", () => {
    assert.equal(resolveIcon("Star"), "star");
    assert.equal(resolveIcon("CircleShapeSolid"), "circle"); // the original default
    assert.equal(resolveIcon("Emoji2"), "happy");
    assert.equal(resolveIcon("Sad"), "sad");
    assert.equal(resolveIcon("none"), "none");
    assert.equal(resolveIcon("NoSuchIcon"), undefined);
    assert.equal(resolveIcon(""), undefined);
});

test("every alias is unique to one icon", () => {
    const seen = new Map<string, string>();
    for (const [name, aliases] of Object.entries(ICON_ALIASES)) {
        for (const a of aliases) {
            assert.ok(!seen.has(a) || seen.get(a) === name, `${a} used by ${seen.get(a)} and ${name}`);
            seen.set(a, name);
        }
    }
});

test("parseIconConfig reads a single icon name", () => {
    assert.deepEqual(parseIconConfig("FavoriteStarFill"), { defaultIcon: "star", perOption: {} });
    assert.deepEqual(parseIconConfig(""), { defaultIcon: "circle", perOption: {} });
    assert.deepEqual(parseIconConfig("unknown-thing"), { defaultIcon: "circle", perOption: {} });
});

test("parseIconConfig reads the original JSON format", () => {
    const c = parseIconConfig('{"434350002": {"icon": "Sad", "color": "#ff0000"}, "434350001": {"color": "orange"}, "434350000": {"icon": "Emoji2"}}');
    assert.equal(c.defaultIcon, "circle");
    assert.deepEqual(c.perOption["434350002"], { icon: "sad", color: "#ff0000" });
    assert.deepEqual(c.perOption["434350001"], { icon: undefined, color: "orange" });
    assert.deepEqual(c.perOption["434350000"], { icon: "happy", color: undefined });
});

test("parseIconConfig reads a default entry", () => {
    const c = parseIconConfig('{"default": {"icon": "Square"}, "1": {"color": "#ff0000"}}');
    assert.equal(c.defaultIcon, "square");
    assert.deepEqual(Object.keys(c.perOption), ["1"]);
});

test("parseIconConfig survives broken JSON", () => {
    assert.deepEqual(parseIconConfig('{"1": {"icon": "Sad"'), { defaultIcon: "circle", perOption: {}, invalid: true });
});

test("buildOptions applies overrides and sorting", () => {
    const raw = [
        { Value: 3, Label: "Charlie", Color: "#0000ff" },
        { Value: 1, Label: "alpha", Color: "#ffffff" },
        { Value: 2, Label: "Bravo", Color: null },
    ];
    const cfg = parseIconConfig('{"2": {"icon": "Flag", "color": "#ff8c00"}}');
    const byValue = buildOptions(raw, "VALUE", cfg);
    assert.deepEqual(byValue.map((o) => o.value), [3, 1, 2]);
    assert.deepEqual(byValue[1], { value: 1, label: "alpha", color: undefined, icon: "circle" });
    assert.deepEqual(byValue[2], { value: 2, label: "Bravo", color: "#ff8c00", icon: "flag" });
    assert.deepEqual(buildOptions(raw, "TEXT", cfg, "en").map((o) => o.label), ["alpha", "Bravo", "Charlie"]);
});

test("usableColor treats white and empty as no colour", () => {
    assert.equal(usableColor("#FFFFFF"), undefined);
    assert.equal(usableColor(""), undefined);
    assert.equal(usableColor("#e81123"), "#e81123");
});

test("readableTextOn picks black or white text", () => {
    assert.equal(readableTextOn("#ffff00"), "#000000");
    assert.equal(readableTextOn("#0000ff"), "#ffffff");
    assert.equal(readableTextOn("#107c10"), "#ffffff");
    assert.equal(readableTextOn("#fde300"), "#000000");
    assert.equal(readableTextOn("orange"), undefined);
});
