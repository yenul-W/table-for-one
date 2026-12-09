# 2. Keyword rules first for solo-friendly scoring

Date: 2026-12-09

## Status

Accepted.

## Context

The README planned an LLM classifier over review and post text. LLM API calls cost money per call, and v1 must run at no cost.

## Decision

Classify Reddit posts and user tips with keyword and phrase rules (e.g. "ate alone", "sat at the counter", "walk-ins only") that map to solo tags with a confidence. The classifier sits behind a `SoloClassifier` interface in `packages/core`, so an LLM implementation can replace it without changing callers.

## Consequences

- Free and deterministic, and easy to unit-test.
- Lower recall: phrasing the rules don't cover is missed. Revisit once there's real data to judge the gap.
