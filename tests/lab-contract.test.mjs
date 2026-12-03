import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import {
  CURRENT_PROTOCOL_VERSION,
  PACKAGE_NAME,
  PACKAGE_VERSION,
  applyProjectPatch,
  createOsInitMessage,
  createOsPatchRejectedMessage,
  createOsProjectSyncMessage,
  getGoldenBaysideProject,
  getGoldenWoodleaProject,
  projectV2ToV1,
  validateChildToHostMessage,
  validateProjectPatchV2,
} from "@development-awareness/lab-contract";
import { verifyManifest } from "../vendor/lab-contract/scripts/verify-manifest.mjs";
import {
  APP_ID,
  buildAppActivityMessage,
  buildAppFocusMessage,
  buildAppReadyMessage,
  buildLearningPatchMessage,
  buildOpenAppMessage,
  buildRequestAuthMessage,
  formatPatchRejectedNotice,
  parseInboundHostMessage,
} from "../src/lib/os-bridge-contract.ts";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const VENDOR_DIR = path.resolve(__dirname, "../vendor/lab-contract");
const EXPECTED_BUNDLE_SHA256 =
  "85f0d97aadaaf940e4df816254345c736f03b10ff4609bba18c10393c5043680";

describe("Academy.lab @development-awareness/lab-contract v2 compliance", () => {
  it("verifies vendored lab-contract SHA-256 manifest and pinned bundle hash", () => {
    const manifestPath = path.join(VENDOR_DIR, "manifest.sha256.json");
    const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
    const check = verifyManifest(VENDOR_DIR, manifestPath);

    assert.equal(check.ok, true, `Manifest errors: ${JSON.stringify(check.errors)}`);
    assert.equal(PACKAGE_NAME, "@development-awareness/lab-contract");
    assert.equal(PACKAGE_VERSION, "2.0.0");
    assert.equal(manifest.packageVersion, "2.0.0");
    assert.equal(manifest.bundleSha256, EXPECTED_BUNDLE_SHA256);
    assert.equal(check.actual.bundleSha256, EXPECTED_BUNDLE_SHA256);
  });

  it("emits protocolVersion 2.0 on every canonical outbound message", () => {
    const ready = buildAppReadyMessage();
    assert.equal(ready.protocolVersion, CURRENT_PROTOCOL_VERSION);
    assert.equal(ready.appId, APP_ID);
    assert.equal(ready.appVersion, "1.0.0");
    assert.equal(validateChildToHostMessage(ready, { senderId: APP_ID }).ok, true);

    const focus = buildAppFocusMessage();
    assert.equal(focus.protocolVersion, CURRENT_PROTOCOL_VERSION);
    assert.equal(validateChildToHostMessage(focus, { senderId: APP_ID }).ok, true);

    for (const target of ["feasolab-au", "homelab-au", "cutsheet-au"]) {
      const open = buildOpenAppMessage(target);
      assert.equal(open.protocolVersion, CURRENT_PROTOCOL_VERSION);
      assert.equal(open.targetAppId, target);
      assert.equal(open.sourceAppId, APP_ID);
      assert.equal("appId" in open, false);
      assert.equal(validateChildToHostMessage(open, { senderId: APP_ID }).ok, true);
    }

    const auth = buildRequestAuthMessage("lab_bar");
    assert.equal(auth.protocolVersion, CURRENT_PROTOCOL_VERSION);
    assert.equal(validateChildToHostMessage(auth, { senderId: APP_ID }).ok, true);

    // APP_ACTIVITY with empty target omits target instead of sending "" (which fails v2 minLen: 1)
    const actEmptyTarget = buildAppActivityMessage({
      event: "lesson_completed",
      target: "   ",
      meta: { part: 1 },
    });
    assert.ok(actEmptyTarget);
    assert.equal(actEmptyTarget.protocolVersion, CURRENT_PROTOCOL_VERSION);
    assert.equal("target" in actEmptyTarget, false);
    assert.equal(validateChildToHostMessage(actEmptyTarget, { senderId: APP_ID }).ok, true);

    const actWithTarget = buildAppActivityMessage({
      event: "app_loaded",
      target: "embedded",
      meta: { embedded: true },
    });
    assert.ok(actWithTarget);
    assert.equal(actWithTarget.target, "embedded");
    assert.equal(validateChildToHostMessage(actWithTarget, { senderId: APP_ID }).ok, true);
  });

  it("parses Protocol 2.0, 2.1 additive fields, and 1.x (proactive 1.0 OS_INIT) into canonical ProjectV2", () => {
    const bayside = getGoldenBaysideProject();
    const initV2 = createOsInitMessage({
      appId: APP_ID,
      windowId: "W-04",
      active: true,
      theme: "light",
      project: bayside,
    });

    // 2.1 additive fields on envelope and project must be tolerated
    const initV21 = {
      ...initV2,
      protocolVersion: "2.1",
      futureHostHint: "ignored-safely",
      project: {
        ...bayside,
        design: { ...bayside.design, futureDesignNote: "ignored" },
      },
    };
    const parsedV21 = parseInboundHostMessage(initV21, "https://www.developmentawareness.com");
    assert.equal(parsedV21.ok, true);
    assert.equal(parsedV21.message.type, "OS_INIT");
    assert.equal(parsedV21.message.protocolMajor, 2);
    assert.equal(parsedV21.message.project.identity.name, bayside.identity.name);
    assert.equal(parsedV21.message.project.site.state, "VIC");
    assert.equal(parsedV21.message.project.design.gfaSqm, 4480);
    assert.equal(parsedV21.message.project.feasibility.marginPct, 9.14);

    // 1.0 proactive OS_INIT (sent before APP_READY) normalizes v1 SiteProject into ProjectV2
    const v1Project = projectV2ToV1(bayside);
    const proactiveV1 = {
      protocolVersion: "1.0",
      type: "OS_INIT",
      appId: APP_ID,
      windowId: "W-04",
      active: true,
      theme: "dark",
      project: v1Project,
    };
    const parsedV1 = parseInboundHostMessage(proactiveV1, "https://www.developmentawareness.com");
    assert.equal(parsedV1.ok, true);
    assert.equal(parsedV1.message.type, "OS_INIT");
    assert.equal(parsedV1.message.protocolMajor, 1);
    assert.equal(parsedV1.message.project.identity.name, bayside.identity.name);
    assert.equal(parsedV1.message.project.site.state, "VIC");
    assert.equal(parsedV1.message.project.design.gfaSqm, 4480);
    assert.equal(parsedV1.message.project.feasibility.marginPct, 9.14);

    // 2.0 OS_PROJECT_SYNC and OS_AUTH_SIGN_OUT parse cleanly
    const syncV2 = createOsProjectSyncMessage({
      sourceAppId: "feasolab-au",
      project: getGoldenWoodleaProject(),
    });
    const parsedSync = parseInboundHostMessage(syncV2, "https://www.developmentawareness.com");
    assert.equal(parsedSync.ok, true);
    assert.equal(parsedSync.message.type, "OS_PROJECT_SYNC");
    assert.equal(parsedSync.message.project.identity.id, "da-site-woodlea-vic");

    const signOut = parseInboundHostMessage(
      { protocolVersion: "2.0", type: "OS_AUTH_SIGN_OUT", appId: APP_ID },
      "https://www.developmentawareness.com"
    );
    assert.equal(signOut.ok, true);
    assert.equal(signOut.message.type, "OS_AUTH_SIGN_OUT");
  });

  it("drops unsupported protocol versions (3.0, 0.9, malformed) with exact error log and drops OS_PAYLOAD", () => {
    const errors = [];
    const logger = { error: (line) => errors.push(line) };

    for (const badVersion of ["3.0", "0.9", "v2.0-beta"]) {
      const res = parseInboundHostMessage(
        { protocolVersion: badVersion, type: "OS_THEME_SYNC", theme: "light" },
        "https://www.developmentawareness.com",
        logger
      );
      assert.equal(res.ok, false);
      assert.equal(res.reason, "unsupported_protocol_version");
      assert.match(
        res.logLine,
        /\[os-bridge\] unsupported protocol version: received=.* supported=2\.x,1\.x app=property-ai-academy type=OS_THEME_SYNC/
      );
    }
    assert.equal(errors.length, 3);

    const payloadMsg = parseInboundHostMessage(
      { protocolVersion: "2.0", type: "OS_PAYLOAD", payload: {} },
      "https://www.developmentawareness.com",
      logger
    );
    assert.equal(payloadMsg.ok, false);
    assert.equal(payloadMsg.reason, "removed_message_type");
  });

  it("handles OS_PATCH_REJECTED with calm plain-English messages and validates learning-only patches", () => {
    const rejected = createOsPatchRejectedMessage({
      projectId: "da-site-bayside-vic",
      revision: 3,
      reason: "unauthorised_section",
      rejectedPaths: ["design"],
      message: 'Writer "property-ai-academy" is not permitted to modify section "design".',
    });
    const parsed = parseInboundHostMessage(rejected, "https://www.developmentawareness.com");
    assert.equal(parsed.ok, true);
    assert.equal(parsed.message.type, "OS_PATCH_REJECTED");

    const notice = formatPatchRejectedNotice(parsed.message.message);
    assert.match(notice, /learning section/i);
    assert.equal(notice.includes("!"), false);

    // Ready-to-use learning patch passes sole-writer ownership and applyProjectPatch
    const bayside = getGoldenBaysideProject();
    const patchMsg = buildLearningPatchMessage({
      projectId: bayside.identity.id,
      baseRevision: bayside.identity.revision,
      completedSkills: [
        {
          skillId: "rics-ai-governance-01",
          title: "RICS Responsible Use of AI Core",
          discipline: "town-planning",
          completedAt: "2026-12-02T00:00:00.000Z",
        },
      ],
      nowIso: "2026-12-02T00:00:00.000Z",
    });
    assert.ok(patchMsg);
    assert.equal(patchMsg.protocolVersion, CURRENT_PROTOCOL_VERSION);
    assert.deepEqual(Object.keys(patchMsg.patch).sort(), ["learning", "provenance"]);

    const applied = applyProjectPatch(bayside, patchMsg.patch, APP_ID, {
      baseRevision: bayside.identity.revision,
      nowIso: "2026-12-02T00:00:00.000Z",
    });
    assert.equal(applied.ok, true);
    assert.equal(applied.revision, 2);
    assert.equal(applied.project.learning.completedSkills.length, 1);
    assert.deepEqual(applied.project.design, bayside.design);
    assert.deepEqual(applied.project.feasibility, bayside.feasibility);

    // Attempting to write an unowned section fails validation
    const badPatch = validateProjectPatchV2(
      { design: { storeys: 2 } },
      { writerId: APP_ID, strict: true }
    );
    assert.equal(badPatch.ok, false);

    // Own-app OS_PROJECT_SYNC parses revision cleanly for commit-ack handling
    const ownAck = createOsProjectSyncMessage({
      sourceAppId: APP_ID,
      project: applied.project,
      revision: applied.revision,
    });
    const parsedAck = parseInboundHostMessage(ownAck, "https://www.developmentawareness.com");
    assert.equal(parsedAck.ok, true);
    assert.equal(parsedAck.message.type, "OS_PROJECT_SYNC");
    assert.equal(parsedAck.message.sourceAppId, APP_ID);
    assert.equal(parsedAck.message.revision, 2);

    // stale_revision OS_PATCH_REJECTED formats calmly with updated revision
    const staleRej = createOsPatchRejectedMessage({
      projectId: bayside.identity.id,
      revision: 4,
      reason: "stale_revision",
      rejectedPaths: ["identity.revision"],
    });
    const staleNotice = formatPatchRejectedNotice(staleRej);
    assert.match(staleNotice, /revision 4/i);
    assert.equal(staleNotice.includes("!"), false);
  });
});
