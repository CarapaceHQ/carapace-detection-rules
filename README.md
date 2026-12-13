# carapace-detection-rules

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/carapace-logo-v2-reverse.png">
    <img src="assets/carapace-logo-v2.png" alt="Carapace" width="380">
  </picture>
</p>

Maintained detection rule packs for the first Carapace slice.

Support Carapace on Patreon: <https://www.patreon.com/carapacehq>

## Scope

This repo owns:

- rule format normalization
- maintained starter rules
- scoring contribution semantics
- fixtures that prove suspicious vs. normal behavior
- a local evaluator that can score the starter rules without external services
- stable rule-hit metadata for agent action receipts

## Source Material

The initial source docs in `docs/` came from earlier `ai-trust-layer` work and have been narrowed into the first local rule pack:

- `docs/Detection-Rule-Format.md`
- `docs/Detection-Engine.md`
- `docs/Risk-Scoring-Model.md`

## Starter Rule Pack

The shipped `rules/core/` pack implements the first-slice rules:

- velocity threshold
- suspicious source or proxy-like forwarded source
- repeated authentication failure
- known prompt injection pattern hit
- endpoint enumeration behavior
- repeated retry anomaly

Each rule ships with the minimum metadata locked in the steering backlog:

- `id`
- `title`
- `severity`
- `eventTypes`
- `condition`
- `outputFlags`
- `scoreContribution`
- `suggestedAction`

## Local Usage

The candidate targets Node.js 24.x with npm 11.x. The package uses ESM and JSON import attributes; other Node/npm versions have not been validated for this candidate.

After package publication, registry installation will use:

```bash
npm install @carapacehq/detection-rules
```

Registry installation is not the verified distribution route for the current pre-publication candidate. Use the [public source quick start](https://github.com/CarapaceHQ/carapace-playground#development) to run the current demo. Release checks separately verify packed tarball consumption.

Evaluate a sequence of Carapace events:

```js
import { coreRules, createRuleEvaluator } from "@carapacehq/detection-rules";

const evaluate = createRuleEvaluator({ rules: coreRules });
const outcome = evaluate(events, previousEvents);
```

The returned outcome includes:

- `hits`
- `flags`
- `score`
- `reasons`
- `action`

The `hits` array is intended to be receipt-safe metadata: rule id, title, severity, event type, flags, score contribution, and suggested action.

Each hit has its own flags array. Editing a returned hit leaves the rule pack and later evaluations unchanged.

Time-window rules count events from the start of the window through the current event, inclusive. They ignore later events and missing or unparseable timestamps. A current event without a usable timestamp cannot trigger a time-window rule.

The evaluator recommends an action; it does not apply enforcement or observe execution outcomes. A match describes the configured heuristic, not authenticated identity or proof of malicious intent. The numeric score is an aggregate rule contribution, not a probability of maliciousness.

## Development

```bash
npm test
npm pack --dry-run
```

Before publishing, include this package in the packed-tarball smoke test from the steering release sequence.

## License

The original starter rules, scoring code, fixtures and documentation in this repository are licensed under the [Apache License, Version 2.0](LICENSE) (`Apache-2.0`).

**Brand assets.** Carapace reserves all rights in its original shield, logos, wordmarks and other brand artwork. The Apache grant excludes these assets. Use your own branding for a fork. Section 6 of the license explains how you may identify the origin of the software.

Third-party materials retain their own terms. See [contribution guidance](CONTRIBUTING.md) before submitting changes.
