import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";
import {
  ALLOWED_DESKTOP_ORIGINS,
  BRIDGE_RATE_LIMIT_MAX,
  MAX_BRIDGE_MESSAGE_BYTES,
  __resetBridgeGuardForTests,
  __setBridgeEnvOverrideForTests,
  buildFrameAncestorsCsp,
  createWindowRateLimiter,
  isAllowedHostOrigin,
  logBridgeDrop,
  parseExtraOrigins,
  resolveInitialHostOrigin,
  validateInboundHostMessage,
} from "../src/lib/bridge-guard.ts";

const originalWindow = globalThis.window;
const originalDocument = globalThis.document;

function mockBrowser(parent, referrer = "", ancestorOrigins = []) {
  const fakeWindow = {
    parent,
    location: { ancestorOrigins },
  };
  globalThis.window = fakeWindow;
  globalThis.document = { referrer };
  return fakeWindow;
}

afterEach(() => {
  __resetBridgeGuardForTests();
  if (originalWindow === undefined) delete globalThis.window;
  else globalThis.window = originalWindow;
  if (originalDocument === undefined) delete globalThis.document;
  else globalThis.document = originalDocument;
});

describe("Academy.lab DA-11 @devaware/os-bridge lockdown", () => {
  it("allows only exact desktop origins by default and rejects vercel.app wildcards and untrusted sites", () => {
    assert.deepEqual(ALLOWED_DESKTOP_ORIGINS, [
      "https://www.developmentawareness.com",
      "https://developmentawareness.com",
    ]);
    assert.equal(isAllowedHostOrigin("https://www.developmentawareness.com"), true);
    assert.equal(isAllowedHostOrigin("https://developmentawareness.com"), true);

    for (const bad of [
      "https://development-awareness-website.vercel.app",
      "https://evil-buildinvestmelb.vercel.app",
      "https://attacker.example",
      "https://evil-developmentawareness.com",
      "null",
      "",
      "*",
    ]) {
      assert.equal(isAllowedHostOrigin(bad), false, `Expected reject for ${bad}`);
    }
  });

  it("resolves initial host origin only when referrer/ancestorOrigins matches exact allowlist, sending nothing to untrusted parents", () => {
    const mockParent = { postMessage: () => {} };
    mockBrowser(mockParent, "https://evil.example/embed");
    assert.equal(resolveInitialHostOrigin(), null);

    mockBrowser(mockParent, "https://development-awareness-website.vercel.app/computer");
    assert.equal(resolveInitialHostOrigin(), null);

    mockBrowser(mockParent, "https://www.developmentawareness.com/computer");
    assert.equal(resolveInitialHostOrigin(), "https://www.developmentawareness.com");

    mockBrowser(mockParent, "", ["https://developmentawareness.com"]);
    assert.equal(resolveInitialHostOrigin(), "https://developmentawareness.com");
  });

  it("drops untrusted origins, untrusted sources, oversized (> 64 KiB) payloads, and floods (> 30/s) with logging", () => {
    const mockParent = { id: "parent" };
    const fakeSelf = mockBrowser(mockParent, "https://www.developmentawareness.com/computer");
    const rogueSibling = { id: "sibling" };

    let nowMs = 5_000;
    const limiter = createWindowRateLimiter({ now: () => nowMs });

    // Valid OS_INIT passes
    const valid = validateInboundHostMessage({
      event: {
        origin: "https://www.developmentawareness.com",
        source: mockParent,
        data: { type: "OS_INIT", theme: "dark" },
      },
      rateLimiter: limiter,
    });
    assert.equal(valid.ok, true);

    // Same-window noise is silently ignored
    const selfNoise = validateInboundHostMessage({
      event: { origin: "https://property-ai-academy.vercel.app", source: fakeSelf, data: { source: "devtools" } },
      rateLimiter: limiter,
    });
    assert.equal(selfNoise.ok, false);
    assert.equal(selfNoise.silent, true);

    // Wrong source window (not window.parent) is rejected
    const badSource = validateInboundHostMessage({
      event: {
        origin: "https://www.developmentawareness.com",
        source: rogueSibling,
        data: { type: "OS_THEME_SYNC", theme: "light" },
      },
      rateLimiter: limiter,
    });
    assert.equal(badSource.ok, false);
    assert.equal(badSource.reason, "untrusted_source");

    // Untrusted origin is rejected
    const badOrigin = validateInboundHostMessage({
      event: {
        origin: "https://evil.example",
        source: mockParent,
        data: { type: "OS_INIT", theme: "light" },
      },
      rateLimiter: limiter,
    });
    assert.equal(badOrigin.ok, false);
    assert.equal(badOrigin.reason, "untrusted_origin");

    // Oversized payload (> 64 KiB) is dropped
    const oversized = validateInboundHostMessage({
      event: {
        origin: "https://www.developmentawareness.com",
        source: mockParent,
        data: { type: "OS_PROJECT_SYNC", project: { name: "x".repeat(MAX_BRIDGE_MESSAGE_BYTES + 100) } },
      },
      rateLimiter: limiter,
    });
    assert.equal(oversized.ok, false);
    assert.equal(oversized.reason, "payload_too_large");

    // Rate limit: 30 messages per 1000 ms allowed; 31st dropped; next window recovers
    nowMs += 2_000;
    for (let i = 0; i < BRIDGE_RATE_LIMIT_MAX; i += 1) {
      const r = validateInboundHostMessage({
        event: {
          origin: "https://www.developmentawareness.com",
          source: mockParent,
          data: { type: "OS_THEME_SYNC", theme: "dark" },
        },
        rateLimiter: limiter,
      });
      assert.equal(r.ok, true, `Message ${i + 1} should pass`);
    }
    const flooded = validateInboundHostMessage({
      event: {
        origin: "https://www.developmentawareness.com",
        source: mockParent,
        data: { type: "OS_THEME_SYNC", theme: "light" },
      },
      rateLimiter: limiter,
    });
    assert.equal(flooded.ok, false);
    assert.equal(flooded.reason, "rate_limit_exceeded");

    // Verify logBridgeDrop emits console.warn
    const warnings = [];
    const origWarn = console.warn;
    console.warn = (...args) => warnings.push(args);
    try {
      logBridgeDrop(flooded.reason, flooded.detail);
    } finally {
      console.warn = origWarn;
    }
    assert.equal(warnings.length, 1);
    assert.equal(warnings[0][0], "[os-bridge] dropped message:");
    assert.equal(warnings[0][1], "rate_limit_exceeded");

    // Recovery after 1 second
    nowMs += 1_001;
    const recovered = validateInboundHostMessage({
      event: {
        origin: "https://www.developmentawareness.com",
        source: mockParent,
        data: { type: "OS_THEME_SYNC", theme: "light" },
      },
      rateLimiter: limiter,
    });
    assert.equal(recovered.ok, true);
  });

  it("supports NEXT_PUBLIC_BRIDGE_EXTRA_ORIGINS in non-prod (rejecting wildcards) and ignores it in Vercel production", () => {
    __setBridgeEnvOverrideForTests({
      extraOriginsRaw: "http://127.0.0.1:3000,https://*.vercel.app,*",
      vercelEnv: "preview",
    });
    assert.deepEqual(parseExtraOrigins(), ["http://127.0.0.1:3000"]);
    assert.equal(isAllowedHostOrigin("http://127.0.0.1:3000"), true);
    assert.equal(isAllowedHostOrigin("https://anything.vercel.app"), false);
    assert.equal(
      buildFrameAncestorsCsp(),
      "frame-ancestors 'self' https://www.developmentawareness.com https://developmentawareness.com http://127.0.0.1:3000"
    );

    // Defence in depth: Vercel production always ignores extra origins
    __setBridgeEnvOverrideForTests({
      extraOriginsRaw: "http://127.0.0.1:3000",
      vercelEnv: "production",
    });
    assert.deepEqual(parseExtraOrigins(), []);
    assert.equal(isAllowedHostOrigin("http://127.0.0.1:3000"), false);
    assert.equal(
      buildFrameAncestorsCsp(),
      "frame-ancestors 'self' https://www.developmentawareness.com https://developmentawareness.com"
    );
  });
});
