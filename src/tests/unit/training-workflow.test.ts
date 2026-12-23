import { assertEquals } from "std/assert";
import {
  nextModel,
  primaryAction,
  resolveActiveModel,
} from "../../lib/training-workflow.ts";

Deno.test("resolveActiveModel - falls back to the first selected model", () => {
  assertEquals(resolveActiveModel(["nbeats", "prophet"], null), "nbeats");
});

Deno.test("resolveActiveModel - keeps the active model while it is selected", () => {
  assertEquals(resolveActiveModel(["nbeats", "prophet"], "prophet"), "prophet");
});

Deno.test("resolveActiveModel - replaces a model that was deselected", () => {
  assertEquals(resolveActiveModel(["nbeats"], "prophet"), "nbeats");
});

Deno.test("resolveActiveModel - returns null without a selection", () => {
  assertEquals(resolveActiveModel([], "prophet"), null);
});

Deno.test("nextModel - walks through the selection in order", () => {
  assertEquals(nextModel(["nbeats", "prophet"], "nbeats"), "prophet");
  assertEquals(nextModel(["nbeats", "prophet"], "prophet"), null);
  assertEquals(nextModel(["nbeats"], "unknown"), null);
});

Deno.test("primaryAction - every step before the results has a way forward", () => {
  assertEquals(primaryAction("selection", "queued"), "configure");
  assertEquals(primaryAction("configuration", "queued"), "start");
  assertEquals(primaryAction("training", "queued"), "start");
  assertEquals(primaryAction("training", "failed"), "start");
  assertEquals(primaryAction("training", "completed"), "view-results");
  assertEquals(primaryAction("results", "completed"), null);
});

Deno.test("primaryAction - allows another run after a completed one", () => {
  assertEquals(primaryAction("configuration", "completed"), "start");
});
