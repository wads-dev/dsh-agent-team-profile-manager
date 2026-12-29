# Verification

`npm run test:matrix` installs each entry of `SUPPORTED_DSH_VERSIONS` in an isolated temporary copy, builds and runs the behaviour tests. For 0.4.0-rc.1, all 12 releases from 0.2.3-alpha.3 to 0.4.0-rc.1 passed 14 of 14 tests.

## Evidence

- Actual native spawn/fork tools and keyless scripted LLM adapters verify requested model and reasoning effort.
- Runtime self-switch and root-controlled descendant switch verify the actual next inference, stable Session ID and prior history.
- Unauthorized routes, unknown targets, invalid effort, cancellation and idempotent retries are exercised.
- Real tool receipts feed the alias projection. A JSONL restart test switches an inactive descendant and checks history on resume.
- The alias Session panel section is registered and rendered through the real slot registry with a fixture owner; the test also checks that the upstream panel still declares the slot.

## Not verified

No real-provider inference or running-browser check of the alias section was performed. Alias display is complementary: it does not replace native row names, breadcrumbs or sidebar labels, and only covers direct children in the root catalog.
