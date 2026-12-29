import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);

/** DSH releases validated by `npm run test:matrix`. Add a version only after its matrix run passes. */
export const SUPPORTED_DSH_VERSIONS = [
  '0.2.3-alpha.3',
  '0.2.3-alpha.4',
  '0.3.0-alpha.1',
  '0.3.0-rc.1',
  '0.3.0-rc.2',
  '0.3.0-rc.3',
  '0.3.0-rc.4',
  '0.3.0-rc.5',
  '0.4.0-alpha.1',
  '0.4.0-alpha.2',
  '0.4.0-alpha.3',
  '0.4.0-rc.1',
];
const PACKAGES = ['agent', 'subagent', 'tools', 'llm', 'scope', 'session', 'agent-team', 'tool-agent-team', 'session-projection', 'tool-subagent'];
const SERVICES = {
  agents: ['list', 'get'], subagents: ['rootOf', 'resolveName', 'listDescendants', 'selectModel'],
  sessionQuery: ['observeSession'], llm: ['resolveCallConfig', 'resolveModelInfo', 'listProviders', 'listModels'],
  tools: ['register', 'get'], sessions: ['flush'], sessionProjections: ['register'], agentTeams: ['isEnabled'],
};

/** Fail closed on an untested or mixed DSH installation, or a missing API. */
export function assertCompatibility(ctx, versionOf = pkg => require('@deepseek-ai/dsh-' + pkg + '/package.json').version) {
  const host = versionOf(PACKAGES[0]);
  if (!SUPPORTED_DSH_VERSIONS.includes(host)) throw new Error('agent-team-profile-manager does not support DSH ' + host + '; supported: ' + SUPPORTED_DSH_VERSIONS.join(', '));
  for (const pkg of PACKAGES) {
    const actual = versionOf(pkg);
    if (actual !== host) throw new Error('agent-team-profile-manager found mixed DSH versions: ' + pkg + ' is ' + actual + ', expected ' + host);
  }
  for (const [service, methods] of Object.entries(SERVICES)) {
    for (const method of methods) if (typeof ctx[service]?.[method] !== 'function') throw new Error('Missing DSH API: ' + service + '.' + method);
  }
}
