# dsh-agent-team-profile-manager

Supports DSH **0.2.3-alpha.3, 0.2.3-alpha.4, 0.3.0-alpha.1, 0.3.0-rc.1 to rc.5, 0.4.0-alpha.1 to alpha.3 and 0.4.0-rc.1** with one package. Each release is validated by automated integration tests (`npm run test:matrix`); live-profile and real-provider verification remain pending. See [verification](docs/VERIFICATION.md).

Native DSH can choose a subagent model at creation, but gives agents no tool to change it, or to name it differently, afterwards. This plugin adds those tools.

## Current scope

The rc.2 Agent Teams service is a task board over the native subagent tree. This plugin preserves native subagent and Team tools; it no longer mounts `spawn_teammate` or blocks `subagent`/`subagent_fork`. Native delegation tools must be configured with `modelSelection: true` to expose explicit child routes. Since DSH 0.2.3, authorized routes come from the live Host setting (`subagentModelSelection`: enabled + allowed models) and apply to every Session immediately; when disabled, only the agent's current route is allowed. Legacy per-Session policy events are ignored, as upstream does. The plugin does not grant route authorization.

| Tool | Behavior |
| --- | --- |
| `list_models` | Lists Session-authorized registered routes; metadata availability is not a successful inference. |
| `get_current_model` | Reports the last-used, pending and next model route for this agent. |
| `switch_model` | Selects the caller’s authorized route for its next step. |
| `switch_teammate_model` | Tree root only: selects a reachable local continuable descendant’s next route, even when inactive. |
| `set_teammate_display_name` | Tree root only: sets/resets a durable alias without changing IDs or tool targets. |

An admitted inference is not interrupted by selection. Descendant switches use the native DSH selection API; an inactive local continuable subagent stays inactive after selection. A persistence error after a selection append is reported as uncertain durability, not falsely rolled back; inspect the route before retrying.

Aliases appear in their own **"Display aliases" section of the Session panel**, right after the native Subagents section. Native row labels, breadcrumbs and sidebar remain upstream-owned and unchanged. Only aliases of direct children present in the current Session catalog are shown. This is not yet equivalent to replacing every visible name.

## Validation

```sh
npm ci --ignore-scripts
npm run check:versions
npm run build
npm test
npm run test:matrix   # every supported DSH release, each in an isolated temporary install
```

Tests use the real DSH AgentLoop, subagent providers, native tool execution and JSONL storage with keyless scripted LLM adapters. The alias section is tested against the real slot registry with a fixture panel owner.

## Version and release rules

**The plugin version is the newest supported DSH version.** `SUPPORTED_DSH_VERSIONS` in [`src/compatibility.js`](src/compatibility.js) is the only source of the supported list: peer dependencies name each of them exactly, and the plugin refuses to start on any other or on a mixed installation. Add a version only after its matrix run passes. CI and the publish workflow run `npm run check:versions`.

Every publication uses npm **`latest`**, including alpha and RC versions, through GitHub Actions OIDC/provenance without an npm token. Publication requires explicit human approval.

MIT. See [NOTICE](NOTICE) and [LICENSE](LICENSE).
