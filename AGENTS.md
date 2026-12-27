# Reviewing AnatoLab

Use the local Graphify index for quick code navigation when available. Run `graphify update .` from the repository root if the index is missing or source files changed. This is a local code-only scan.

- Start with `graphify def NAME`, `graphify callers NAME` or `graphify outline FILE`.
- For broader questions use `graphify query "QUESTION" --budget 500`.
- Check the relevant source directly for dynamic event handlers, mesh data and CSS. Avoid reading the entire generated graph, binary assets or vendored lucide.js for routine reviews.

The static app needs no build. See README.md for server and smoke test instructions.
