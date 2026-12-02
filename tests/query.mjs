// Adapted from upstream MIT test-session-query.ts. See NOTICE.
import SessionQueryEngine from '@deepseek-ai/dsh-session-query';

/** Use the real observation engine, without configuring a search index. */
export class TestSessionQuery extends SessionQueryEngine {
  static inject = ['sessions', 'sessionPersistence', 'sessionProjections'];

  searchSessions() {
    return Promise.reject(new Error('session search is not configured in this test'));
  }

  searchEvents() {
    return Promise.reject(new Error('event search is not configured in this test'));
  }
}
