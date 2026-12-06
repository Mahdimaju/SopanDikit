import assert from "node:assert/strict";
import test from "node:test";
import { calculateRageScore } from "../lib/rage-meter.ts";
import {
  censorSensitiveData,
  checkSafety,
  translateLocally,
  validateTranslateInput,
} from "../lib/translator.ts";

test("Rage Meter scales from calm to critical based on caps, punctuation, lexicon, and burst", () => {
  const empty = calculateRageScore("");
  assert.equal(empty.score, 0);
  assert.equal(empty.tier, "calm");

  const mild = calculateRageScore("Tolong dicek lagi ya dokumennya.");
  assert.ok(mild.score <= 30, `Expected <=30, got ${mild.score}`);

  const extreme = calculateRageScore(
    "REVISI MULU GAK KELAR-KELAR WOY!!! GILA SEENAKNYA AJA MAKSA LEMBUR!!",
    110
  );
  assert.ok(extreme.score >= 86, `Expected >=86, got ${extreme.score}`);
  assert.equal(extreme.tier, "critical");
  assert.equal(extreme.label, "Siap Resign");
});

test("Auto-censor redacts names, companies, amounts, phone numbers, and emails", () => {
  const raw =
    "Pak Budi dari PT Maju Jaya belum bayar Rp 12.500.000 ke 081234567890 atau finance@contoh.co.id";
  const censored = censorSensitiveData(raw);
  assert.ok(censored.includes("Pak [NAMA]"), censored);
  assert.ok(censored.includes("[PERUSAHAAN]"), censored);
  assert.ok(censored.includes("[NOMINAL]"), censored);
  assert.ok(censored.includes("[NO_HP]"), censored);
  assert.ok(censored.includes("[EMAIL]"), censored);
});

test("Safety guardrails reject physical violence and doxxing", () => {
  assert.equal(checkSafety("Revisi mulu capek banget woy!"), false);
  assert.equal(checkSafety("Besok gue bunuh lo di parkiran kantor"), true);
  assert.equal(checkSafety("Mau gue sebar KTP dan alamat rumah lo sekarang"), true);
});

test("Local translator respects validation, channel formatting, tone levels, and zero em dashes", () => {
  const bad = validateTranslateInput({
    inputText: "hai",
    targetRole: "KLIEN",
    channel: "WHATSAPP",
    toneLevel: 2,
    language: "ID",
  });
  assert.equal(bad.ok, false);

  const res = translateLocally({
    inputText: "Revisi mulu di luar kesepakatan awal woy! Bayar dulu invoice sebelumnya.",
    targetRole: "KLIEN",
    channel: "EMAIL",
    toneLevel: 4,
    language: "ID",
  });
  assert.equal(res.flaggedUnsafe, false);
  assert.ok(res.translatedText.startsWith("Subjek:"), res.translatedText);
  assert.ok(!res.translatedText.includes("\u2014"), "Em dash found in translatedText");
  assert.ok(!res.hrSafetyNote.includes("\u2014"), "Em dash found in hrSafetyNote");
  assert.ok(!res.strategyNote.includes("\u2014"), "Em dash found in strategyNote");
  assert.ok(res.hrSafetyScore >= 85 && res.hrSafetyScore <= 100);
});
