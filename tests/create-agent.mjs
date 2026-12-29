/** DSH 0.3+ creates agents through the registry; older releases use the loop. */
export async function createAgent(ctx, id, agentOptions) {
  if (typeof ctx.agentLoop.create === 'function') return ctx.agentLoop.create(id, agentOptions);
  return (await ctx.agents.create({ sessionId: id, agentOptions })).agent;
}
