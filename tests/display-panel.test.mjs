import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import React from 'react';
import * as jsx from 'react/jsx-runtime';
import { createRoot } from 'react-dom/client';
import { JSDOM } from 'jsdom';

const section = 'conversation.session.panel.section';

// DSH exposes its client exports through the browser module loader, not the Host entry.
async function loadClientBundle(entry, modules = {}) {
  const url = new URL(entry, import.meta.url);
  let result;
  vm.runInNewContext(await readFile(url, 'utf8'), {
    window: { __ModuleLoader__: { load: ({ factory }) => {
      result = factory(name => {
        assert.ok(Object.hasOwn(modules, name), `Declared browser module: ${name}`);
        return modules[name];
      });
    } } },
    document, getComputedStyle, setTimeout, clearTimeout, queueMicrotask, console, URLSearchParams,
  }, { filename: url.pathname });
  return result;
}

test('alias section joins the official Session panel without claiming native navigation', async t => {
  const dom = new JSDOM('<html><head></head><body><div id="root"></div></body></html>', { url: 'http://localhost' });
  const globals = ['window', 'document', 'HTMLElement', 'getComputedStyle', 'IS_REACT_ACT_ENVIRONMENT'];
  const previous = Object.fromEntries(globals.map(key => [key, Object.getOwnPropertyDescriptor(globalThis, key)]));
  Object.assign(globalThis, { window: dom.window, document: dom.window.document, HTMLElement: dom.window.HTMLElement,
    getComputedStyle: dom.window.getComputedStyle, IS_REACT_ACT_ENVIRONMENT: true });
  let root;
  t.after(async () => {
    if (root) await React.act(async () => root.unmount());
    dom.window.close();
    for (const key of globals) {
      if (previous[key]) Object.defineProperty(globalThis, key, previous[key]); else delete globalThis[key];
    }
  });
  root = createRoot(document.getElementById('root'));
  const { SlotCore } = await loadClientBundle(import.meta.resolve('@deepseek-ai/dsh-client-ui-slots/client'));
  const slots = new SlotCore();
  // Mirror the upstream slot declarations; leave dispatch and validation to the real SlotCore.
  slots.register({ name: 'root', children: {
    [section]: { kind: 'list', scope: 'session' },
    } }, () => null);
  const values = { agentTeam: { enabled: true, tasks: [] }, agentTeamDisplayNames: { child: 'Backend — Revisão', orphan: 'Not in catalog' },
    subagentCatalog: [{ id: 'child', name: 'backend', label: 'Native backend', mode: 'continuable', activity: 'inactive', createdAt: 1 }] };
  let state = { byId: { child: { running: false } }, projectionsBySession: {
    lead: { state: 'ready', values }, child: { state: 'ready', values: { subagentCatalog: [] } },
  } };
  const setValues = next => { state = { ...state, projectionsBySession: { ...state.projectionsBySession, lead: { state: 'ready', values: next } } }; };
  const dictionaries = new Map();
  const disposers = [];
  const ctx = {
    slots: { entries: name => slots.entries(name), subscribe: (name, fn) => slots.subscribe(name, fn),
      inject: (_name, callback) => { const out = callback(); if (out && typeof out.next === 'function') { for (const d of out) disposers.push(d); } else disposers.push(out); },
      register: (spec, component) => slots.register(spec, component) },
    locale: { register: (ns, dict) => {
      assert.equal(dictionaries.has(ns), false, 'unique locale namespace'); dictionaries.set(ns, dict);
      return () => dictionaries.delete(ns);
    }, bind: ns => key => dictionaries.get(ns)?.en?.[key] ?? key },
    effect: callback => { const dispose = callback(); disposers.push(dispose); },
  };
  const modules = { react: React, 'react/jsx-runtime': jsx };
  // The panel owner declares this slot in every supported DSH; how native subagents are listed varies by release.
  const owner = await readFile(new URL(import.meta.resolve('@deepseek-ai/dsh-client-ui-session-panel/client')), 'utf8');
  assert.ok(owner.includes(section), 'upstream Session panel still declares the section slot');
  const aliases = await loadClientBundle('../lib/client.js', modules);
  const ownDisposersStart = disposers.length;
  aliases.apply(ctx);
  const byId = id => slots.entriesOfSlot(section).find(entry => entry.options.id === id);
  const own = byId('agent-team-profile-aliases');
  assert.ok(own, 'alias section registered in the official Session panel slot');
  assert.equal(own.options.order, 210, 'after subagents (200), before shared tasks (250)');
  assert.equal(own.options.label(), 'Display aliases');
  assert.equal(slots.entriesOfSlot(section).length, 1);
  const standard = () => ({ sessionId: 'lead', useSessions: selector => selector(state),
    useSessionStatus: selector => selector(new Map()), dismissOverlay: () => {} });
  const render = () => React.createElement(own.component, { ...standard(), t: ctx.locale.bind(own.locale) });
  await React.act(async () => root.render(render()));
  const panel = () => document.querySelector('[data-agent-team-aliases]');
  assert.ok(panel().textContent.includes('Backend — Revisão'));
  assert.match(panel().textContent, /Visual labels only/, 'section receives its registered locale copy');
  assert.ok(panel().textContent.includes('backend · child'));
  assert.equal(panel().textContent.includes('Not in catalog'), false);
  assert.equal(panel().querySelectorAll('button,a').length, 0, 'alias section does not claim native navigation');
  setValues({ ...values, agentTeamDisplayNames: { child: '<img src=x onerror=alert(1)> ADMIN — Ágil' } });
  await React.act(async () => root.render(render()));
  assert.ok(panel().textContent.includes('<img src=x onerror=alert(1)> ADMIN — Ágil'));
  assert.equal(panel().querySelector('img'), null, 'aliases render as React text');
  assert.equal(values.subagentCatalog[0].name, 'backend');
  setValues({ ...values, agentTeamDisplayNames: {} });
  await React.act(async () => root.render(render()));
  assert.equal(panel(), null, 'reset removes aliases without touching catalog');
  for (const dispose of disposers.splice(ownDisposersStart).reverse()) dispose?.();
  assert.equal(byId('agent-team-profile-aliases'), undefined, 'plugin unload removes only its section');
  assert.equal(dictionaries.has('agent-team-profile-aliases'), false);
  for (const dispose of disposers.reverse()) dispose?.();
});
