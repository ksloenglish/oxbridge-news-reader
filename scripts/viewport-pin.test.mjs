import assert from "node:assert/strict";
import test from "node:test";
import { shellPinForVisualViewport } from "../src/viewport-pin.js";

const phone = { width: 390, height: 844 };

test("pinch-zoom does not resize the shell to the visible slice", () => {
  const zoomed = {
    offsetTop: 120,
    offsetLeft: 97,
    width: 195,
    height: 422,
    scale: 2,
  };
  const update = shellPinForVisualViewport(zoomed, { height: 844, pinned: false }, phone);
  assert.equal(update.action, "clear");
  assert.equal(update.width, undefined);
  assert.equal(update.transform, undefined);
});

test("pinch-zoom still clears when scale has not caught up to the resize", () => {
  const update = shellPinForVisualViewport(
    { offsetTop: 80, offsetLeft: 90, width: 195, height: 422, scale: 1 },
    { height: 844, pinned: true },
    phone,
  );
  assert.equal(update.action, "clear");
});

test("a layout viewport that really got narrower is not treated as pinch-zoom", () => {
  const narrow = { width: 195, height: 422 };
  const update = shellPinForVisualViewport(
    { offsetTop: 0, offsetLeft: 0, width: 195, height: 422, scale: 1 },
    { height: 422, pinned: false },
    narrow,
  );
  assert.deepEqual(update, { action: "skip" });
});

test("a zoom that has not been panned does not shorten the shell", () => {
  const update = shellPinForVisualViewport(
    { offsetTop: 0, offsetLeft: 0, width: 195, height: 422, scale: 2 },
    { height: 844, pinned: false },
    phone,
  );
  assert.equal(update.action, "clear");
});

test("iPad overscroll still pins the shell when scale is 1", () => {
  const update = shellPinForVisualViewport(
    { offsetTop: 44, offsetLeft: 0, width: 768, height: 980, scale: 1 },
    { height: 1024, pinned: false },
    { width: 768, height: 1024 },
  );
  assert.deepEqual(update, {
    action: "pin",
    frameHeight: "1024px",
    shellHeight: "980px",
    transform: "translate(0px, 44px)",
    width: "",
  });
});

test("a horizontal overscroll at scale 1 still sets shell width to the visual viewport", () => {
  const update = shellPinForVisualViewport(
    { offsetTop: 0, offsetLeft: 12, width: 768, height: 1024, scale: 1 },
    { height: 1024, pinned: false },
    { width: 768, height: 1024 },
  );
  assert.equal(update.action, "pin");
  assert.equal(update.width, "768px");
  assert.equal(update.transform, "translate(12px, 0px)");
});

test("keyboard and URL-bar height changes still pin while scale is 1", () => {
  const update = shellPinForVisualViewport(
    { offsetTop: 0, offsetLeft: 0, width: 390, height: 420, scale: 1 },
    { height: 844, pinned: false },
    phone,
  );
  assert.deepEqual(update, {
    action: "pin",
    frameHeight: "420px",
    shellHeight: "420px",
    transform: "",
    width: "",
  });
});

test("an unshifted shell that already matches the visual viewport is left alone", () => {
  const update = shellPinForVisualViewport(
    { offsetTop: 0, offsetLeft: 0, width: 390, height: 844, scale: 1 },
    { height: 843, pinned: false },
    phone,
  );
  assert.deepEqual(update, { action: "skip" });
});

test("hairline scale noise does not disable the overscroll pin", () => {
  const update = shellPinForVisualViewport(
    { offsetTop: 30, offsetLeft: 0, width: 390, height: 844, scale: 1.005 },
    { height: 844, pinned: false },
    phone,
  );
  assert.equal(update.action, "pin");
  assert.equal(update.transform, "translate(0px, 30px)");
});

test("a stale transform is cleared once the viewport is no longer shifted", () => {
  const update = shellPinForVisualViewport(
    { offsetTop: 0, offsetLeft: 0, width: 390, height: 844, scale: 1 },
    { height: 844, pinned: true },
    phone,
  );
  assert.equal(update.action, "pin");
  assert.equal(update.transform, "");
  assert.equal(update.width, "");
});
