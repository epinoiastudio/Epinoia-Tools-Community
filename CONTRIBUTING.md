# Contributing

We welcome reproducible bug reports, documentation improvements, accessibility fixes, translation work, and tests for the existing tools. For significant feature changes, discuss the proposal before implementation.

1. Work on a separate branch in a local clone of the community repository.
2. Install the locked dependencies with `npm ci` on Node.js 22.
3. Keep changes focused; add a regression test when applicable.
4. Run `npm test` and `npm run build`; describe actual results and manual checks.
5. Submit a pull request explaining the change, impact, and any remaining limitations.

Preserve local processing, explicit saving, validated imports, accessibility, and the absence of tracking. Use only synthetic examples; never attach customer records, credentials, personal contact details, real invoices or unredacted logs. Do not introduce remote services, browser automation, or additional dependencies without review. By submitting original contributions, you agree to license them under the project's MIT license and confirm you have the right to do so. Preserve third-party notices when using third-party code. Do not submit confidential source code.
