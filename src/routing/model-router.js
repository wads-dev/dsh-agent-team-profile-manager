/** Runtime switches use DSH's native durable model owner, never request hooks. */
export const same = (a, b) => !!a && !!b && a.provider === b.provider && a.model === b.model && a.reasoningEffort === b.reasoningEffort;
const wire = route => ({ provider: route?.provider ?? null, model: route?.model ?? null, reasoning_effort: route?.reasoningEffort ?? null });

export class ModelRouter {
  constructor(ctx) {
    this.ctx = ctx;
    this.locks = new Map();
  }

  info(agent) {
    const config = agent.session.requestHeader()?.config;
    const current = config ?? agent.options;
    const next = agent.model.current() ?? current;
    return { session: agent.id, current: wire(current), pending: same(current, next) ? null : wire(next), next: wire(next) };
  }

  /**
   * Match native subagent selection authority (DSH 0.2.3+): the live Host setting
   * authorizes exact routes for every Session; when it is disabled or absent, only
   * the caller's current route is allowed. Invalid enabled settings throw (fail closed).
   * Legacy per-Session `subagent/model-selection-policy` events are ignored, as upstream does.
   */
  allows(caller, route) {
    const allowed = this.ctx.get('subagentModelSelection')?.allowedRoutes();
    if (allowed !== undefined) return allowed.some(item => item.provider === route.provider && item.model === route.model);
    const fallback = caller.model.current() ?? caller.options;
    return route.provider === fallback.provider && route.model === fallback.model;
  }

  authorizedRoute(caller, args) {
    if (!args.provider || !args.model) throw new Error('Both provider and model are required');
    if (!this.allows(caller, args)) throw new Error('Requested route is not allowed for this Session');
    return { provider: args.provider, model: args.model,
      ...(args.reasoning_effort === undefined ? {} : { reasoningEffort: args.reasoning_effort }) };
  }

  switchDescendant(caller, id, args, signal) {
    return this.serialize(id, async () => {
      signal.throwIfAborted();
      const route = this.authorizedRoute(caller, args);
      const previous = await this.observeSelection(id, signal);
      signal.throwIfAborted();
      this.authorizedRoute(caller, args);
      const next = await this.ctx.subagents.selectModel(id, route, { kind: 'ancestor', agent: caller }, signal);
      const current = previous?.lastUsed;
      return { session: id, changed: !same(previous?.next, next), current: wire(current),
        pending: same(current, next) ? null : wire(next), next: wire(next), effective: 'next-model-invocation' };
    });
  }

  async observeSelection(id, signal) {
    const observation = await this.ctx.sessionQuery.observeSession(id, { signal });
    try { return observation.projections?.values.modelSelection; }
    finally { observation[Symbol.dispose](); }
  }

  switchSelf(agent, args, signal) {
    return this.serialize(agent.id, async () => {
      signal.throwIfAborted();
      const route = this.authorizedRoute(agent, args);
      await this.ctx.llm.resolveCallConfig(route, signal);
      signal.throwIfAborted();
      if (this.ctx.agents.get(agent.id) !== agent) throw new Error('Caller is no longer live');
      this.authorizedRoute(agent, args);
      const changed = !same(agent.model.current(), route);
      if (changed) agent.model.select(route);
      try { await this.ctx.sessions.flush(agent.session); }
      catch (error) { throw new Error('Route committed in memory but durability checkpoint failed; inspect get_current_model before retrying', { cause: error }); }
      return { changed, ...this.info(agent), effective: 'next-model-invocation' };
    });
  }

  serialize(id, run) {
    const operation = (this.locks.get(id) ?? Promise.resolve()).then(run);
    const tail = operation.catch(() => undefined);
    this.locks.set(id, tail);
    void tail.then(() => { if (this.locks.get(id) === tail) this.locks.delete(id); });
    return operation;
  }
}
