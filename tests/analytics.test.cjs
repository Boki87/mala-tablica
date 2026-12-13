const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const vm = require('node:vm');

const source = readFileSync(path.join(__dirname, '..', 'analytics.js'), 'utf8');
const config = { token: 'phc_test_project', host: 'https://eu.i.posthog.com' };

function browser({ hostname = 'tablica.rs', protocol = 'https:', settings = config, navigator = {}, posthog } = {}) {
  const inserted = [];
  const notice = { hidden: true };
  const window = { TablicaAnalyticsConfig: settings, posthog };
  const document = {
    getElementById: () => notice,
    createElement: () => ({}),
    getElementsByTagName: () => [{ parentNode: { insertBefore: element => inserted.push(element) } }]
  };
  const context = vm.createContext({ window, document, navigator, location: { hostname, protocol }, URL });
  vm.runInContext(source, context);
  return { window, inserted, notice, context, options: window.posthog?._i?.[0]?.[1] };
}

test('PostHog starts once on production with private inputs and recordings excluded', () => {
  const app = browser();
  assert.equal(app.inserted.length, 1);
  assert.equal(app.inserted[0].src, 'https://eu-assets.i.posthog.com/static/array.js');
  assert.equal(app.inserted[0].async, true);
  assert.equal(app.options.disable_session_recording, true);
  assert.equal(app.options.capture_exceptions, false);
  assert.equal(app.options.person_profiles, 'identified_only');
  assert.equal(app.options.persistence, 'localStorage');
  assert.equal(app.options.mask_all_text, true);
  assert.equal(app.options.mask_all_element_attributes, true);
  assert.deepEqual(Array.from(app.options.autocapture.css_selector_allowlist), ['#practice-tab', '#review-tab', '#start-button']);
  assert.equal(app.notice.hidden, false);
  vm.runInContext(source, app.context);
  assert.equal(app.inserted.length, 1);
});

test('local files, preview addresses, missing configuration and privacy signals never load PostHog', () => {
  for (const setup of [
    { hostname: '', protocol: 'file:' }, { hostname: 'localhost', protocol: 'http:' },
    { hostname: 'mala-tablica-example.vercel.app' }, { protocol: 'http:' },
    { settings: null }, { settings: { token: config.token } },
    { navigator: { doNotTrack: '1' } }, { navigator: { globalPrivacyControl: true } }
  ]) {
    const app = browser(setup);
    assert.equal(app.inserted.length, 0);
    assert.doesNotThrow(() => app.window.TablicaAnalytics.capture('practice_started', {}));
  }
  const debug = browser({ hostname: 'localhost', protocol: 'http:', settings: { ...config, debug: true } });
  assert.equal(debug.inserted.length, 1);
  assert.equal(debug.options.before_send({ event: '$pageview', properties: {} }).properties.is_test, true);
});

test('practice events use an allowlist and cannot include answers, results or PINs', () => {
  const app = browser();
  app.window.TablicaAnalytics.capture('practice_finished', {
    learner_mode: 'child', operation: 'mixed', duration_minutes: 10, targeted: false,
    completion: 'timer', answer: '56', pin: '1234', history: [{ outcome: 'wrong' }], correct: 5
  });
  const [method, event, properties] = app.window.posthog[0];
  assert.equal(method, 'capture');
  assert.equal(event, 'practice_finished');
  assert.deepEqual(JSON.parse(JSON.stringify(properties)), {
    learner_mode: 'child', operation: 'mixed', duration_minutes: 10, targeted: false, completion: 'timer'
  });
  app.window.TablicaAnalytics.capture('answer_submitted', { answer: '56' });
  assert.equal(app.window.posthog.length, 1);
});

test('outgoing events remove DOM payloads and URL queries; unrelated automatic events are dropped', () => {
  const { options } = browser();
  assert.equal(options.before_send({ event: '$snapshot', properties: {} }), null);
  const event = options.before_send({ event: '$pageview', properties: {
    $current_url: 'https://tablica.rs/?answer=56#pin=1234',
    $referrer: 'https://example.com/path?private=value',
    $elements: [{ text: '56' }], $elements_chain: 'secret', $set: { email: 'private' },
    $set_once: { name: 'private' }, $ip: '127.0.0.1'
  } });
  assert.deepEqual(JSON.parse(JSON.stringify(event.properties)), {
    $current_url: 'https://tablica.rs/', $referrer: 'https://example.com/path', app: 'mala-tablica', is_test: false
  });
});

test('a blocked or failed SDK never throws into practice code', () => {
  const app = browser({ posthog: { __loaded: true, init() {}, capture() { throw new Error('blocked'); } } });
  assert.doesNotThrow(() => app.window.TablicaAnalytics.capture('practice_started', { learner_mode: 'child' }));
  const failed = browser({ posthog: { __loaded: true, init() { throw new Error('unavailable storage'); } } });
  assert.doesNotThrow(() => failed.window.TablicaAnalytics.capture('practice_started', {}));
});
