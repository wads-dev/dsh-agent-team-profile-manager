# Changelog

## 0.4.0-rc.1

- One package now supports DSH 0.2.3-alpha.3 through 0.4.0-rc.1 (12 releases), each validated with `npm run test:matrix`. The guard accepts only that list and rejects mixed installations.
- No change to the tools or to their behaviour. The display alias section works with the Session panel of every supported release.
- Removed the unused per-version compatibility modules.

## 0.2.3-alpha.3

- Use the native DSH `subagents.selectModel` API for descendant model switches, including inactive continuable subagents. Switching does not wake the subagent.
- Keep Host route authorization, root-only target selection and visual aliases.

## 0.2.3-alpha.2

- Align plugin and all DSH packages exactly to 0.2.3-alpha.2; Cordis `~4.2.0-alpha.1` and plugin loader `~1.2.0-alpha.1`, matching the Host.
- **Breaking upstream change:** model-route authorization is now the live Host setting (`subagentModelSelection.allowedRoutes()`), not a per-Session event. Runtime switches and `list_models` follow the same rule as native delegation; legacy policy events are ignored.
- **Breaking upstream change:** the subagent catalog moved from the header menu into the Session panel. Display aliases are now an official Session panel section (order 210, after Subagents) instead of the removed header footer slot.
- 0.2.3-alpha.1 is intentionally skipped: its DSH packages declare Cordis `~4.1.0` while requiring 4.2 APIs (`Context.root`), so the runtime cannot start without forced dependency resolution.

## 0.2.2-rc.5

- Align plugin, declared DSH packages and guard exactly to rc.5.
- Public integration contracts and relevant UI sources match rc.4; validate with the rc.5 integration suite.

## 0.2.2-rc.4

- Align plugin, declared DSH packages and runtime guard exactly to rc.4.
- Relevant public APIs and subagent UI source match rc.3; the local integration suite passes.
- Publish through GitHub Actions OIDC to `latest`; no running-profile changes.

## 0.2.2-rc.3 (local work, not published)

- Align the plugin and all DSH integrations exactly to rc.3.
- Validate native creation, runtime model selection and complementary alias display against rc.3.
- No push, npm publication or live-profile change authorized.

## 0.2.2-rc.2 (unreleased, migration in progress)

- Begin adapting model routing to the native subagent tree and agent model selection.
- Visual aliases and the full regression suite are not yet migrated; do not publish.

## Unreleased

- Enable dynamic Team model discovery, spawning and runtime switching for existing and new sessions; preserve session history and model selections across restarts.
- Discover live provider catalogs, support exact adapter lookup for unlisted models, and report partial catalog failures.

## 0.2.2-rc.1

- Align the plugin and all DSH peers/dev dependencies exactly to DSH `0.2.2-rc.1`; use Cordis 4.1.0 and Loader 1.1.0.
- Update compatibility guard and build against the rc.1 browser bundle.
- Keep npm OIDC publishing on `latest` and enforce version parity in CI.

## 0.2.2-alpha.2

- Align the plugin with DSH `0.2.2-alpha.2`.

## 0.2.1-rc.4

- Align plugin and exact DSH integration dependencies with DSH `0.2.1-rc.4`.
- Update runtime guard, upstream browser bundle and release verification.

## 0.2.1-rc.3

- Support DSH `0.2.1-rc.3` with matching exact integration dependencies and runtime guard.
- Build and validate the alias-aware panel against the rc.3 upstream bundle.
- Retain tokenless GitHub OIDC publishing to the `rc` npm tag.

## 0.2.1-rc.2

- Declare exact compatibility with DSH `0.2.1-rc.2`; align plugin version, DSH peers/dev dependencies, and lockfile.
- Use the matching stable Cordis `~4.0.5` and Loader `~1.0.6` ranges.
- Add an explicit rc.2 runtime compatibility guard and build the alias-aware panel from the rc.2 upstream bundle.
- Update release checks, installation guidance and prerelease dist-tag instructions for rc.2.

## 0.2.1-alpha.3

- Publish identity: dsh-agent-team-profile-manager; align Cordis bundle, Host plugin, browser module, locale and diagnostics. Preserve persisted event/projection keys.
- Move repository metadata to wads-dev/dsh-agent-team-profile-manager; default npm publication to public access with the latest tag and document the matching alpha dist-tag.

- Pin plugin and DSH integration packages to alpha.3.
- Replace removed startContinuable interception with startActivation.
- Deduplicate both team:policy and team:identity registrations.
- Build browser alias panel from the matching alpha.3 upstream client.
- Default to Team-first delegation: hide standard subagent tools and guard scoped bypasses without disabling the shared runtime.
- Inject explicit model-choice and reusable-member guidance; operator opt-out via disableSubagents: false. Human choice is prompt guidance, not fabricated runtime consent.
- Repair integration fixtures with the current persistence export and real filesystem/working-directory services.
- Add release prepack validation and policy lifecycle regressions.


## 0.2.1-alpha.2

### Improvements
- Align the plugin release and all DSH integration dependencies with DSH `0.2.1-alpha.2` (and its matching Cordis alpha releases).
- Add provider/model/reasoning-effort selection when spawning teammates and model discovery through `list_models`.
- Add teammate model-switch tools that apply the selected route on the next inference without replacing the teammate session.
- Add Lead-controlled teammate display aliases, persisted with successful tool results and used only for UI labels; stable teammate targets remain unchanged.

### Compatibility
- Add an explicit DSH `0.2.1-alpha.2` compatibility guard for required runtime services and methods.

### Verification
- Build and focused release validation pass. The complete test suite is not yet passing; the alpha.2 Team-service test fixture currently fails to expose Team tools, so runtime integration remains unverified.
