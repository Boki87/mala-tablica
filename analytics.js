(() => {
  'use strict';
  if (window.TablicaAnalytics) return;
  const config = window.TablicaAnalyticsConfig;
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
  const production = location.protocol === 'https:' && ['tablica.rs', 'www.tablica.rs'].includes(location.hostname);
  const test = local && config?.debug === true;
  const allowedEvents = new Set(['$pageview', '$pageleave', '$autocapture', 'practice_started', 'practice_finished']);
  let enabled = false;
  window.TablicaAnalytics = Object.freeze({
    capture(event, properties = {}) {
      if (!enabled || !['practice_started', 'practice_finished'].includes(event)) return;
      // Explicit schema: never forward task IDs, answers, scores, records or PINs.
      const safe = {};
      if (['parent', 'child'].includes(properties.learner_mode)) safe.learner_mode = properties.learner_mode;
      if (['multiply', 'divide', 'mixed'].includes(properties.operation)) safe.operation = properties.operation;
      if (Number.isInteger(properties.duration_minutes) && properties.duration_minutes >= 1 && properties.duration_minutes <= 30) safe.duration_minutes = properties.duration_minutes;
      if (typeof properties.targeted === 'boolean') safe.targeted = properties.targeted;
      if (event === 'practice_finished' && ['timer', 'manual'].includes(properties.completion)) safe.completion = properties.completion;
      try { window.posthog.capture(event, safe); } catch { /* Analytics cannot interrupt practice. */ }
    }
  });
  if ((!production && !test) || !config?.token || !config?.host || navigator.doNotTrack === '1' || navigator.globalPrivacyControl === true) return;

  const notice = document.getElementById('analytics-notice');
  if (notice) notice.hidden = false;

  function cleanUrl(value) {
    try {
      const url = new URL(value);
      return `${url.origin}${url.pathname}`;
    } catch { return ''; }
  }

  try {
    // Official asynchronous PostHog HTML bootstrap. No network is needed to use the app.
    !function(t,e){var o,n,p,r;e.__SV||(window.posthog && window.posthog.__loaded)||(window.posthog=e,e._i=[],e.init=function(i,s,a){function g(t,e){var o=e.split('.');2==o.length&&(t=t[o[0]],e=o[1]),t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}}p||((p=t.createElement('script')).type='text/javascript',p.crossOrigin='anonymous',p.async=!0,p.src=s.api_host.replace('.i.posthog.com','-assets.i.posthog.com')+'/static/array.js',p.onerror=function(){p=null},(r=t.getElementsByTagName('script')[0]).parentNode.insertBefore(p,r));var u=e;for(void 0!==a?u=e[a]=[]:a='posthog',u.people=u.people||[],Object.defineProperty(u,'toString',{configurable:!0,enumerable:!0,writable:!0,value:function(t){var e='posthog';return'posthog'!==a&&(e+='.'+a),t||(e+=' (stub)'),e}}),Object.defineProperty(u.people,'toString',{configurable:!0,enumerable:!0,writable:!0,value:function(){return u.toString(1)+'.people (stub)'}}),o='init capture register register_once register_for_session unregister unregister_for_session getFeatureFlag getFeatureFlagResult isFeatureEnabled reloadFeatureFlags updateEarlyAccessFeatureEnrollment getEarlyAccessFeatures on onFeatureFlags onSessionId getSurveys getActiveMatchingSurveys renderSurvey canRenderSurvey getNextSurveyStep identify setPersonProperties group resetGroups setPersonPropertiesForFlags resetPersonPropertiesForFlags setGroupPropertiesForFlags resetGroupPropertiesForFlags reset get_distinct_id getGroups get_session_id get_session_replay_url alias set_config startSessionRecording stopSessionRecording sessionRecordingStarted captureException loadToolbar get_property getSessionProperty createPersonProfile opt_in_capturing opt_out_capturing has_opted_in_capturing has_opted_out_capturing clear_opt_in_out_capturing debug'.split(' '),n=0;n<o.length;n++)g(u,o[n]);e._i.push([i,s,a])},e.__SV=1)}(document,window.posthog||[]);
    window.posthog.init(config.token, {
      api_host: config.host,
      defaults: '2026-08-30',
      persistence: 'localStorage',
      person_profiles: 'identified_only',
      capture_pageview: true,
      capture_pageleave: true,
      autocapture: {
        dom_event_allowlist: ['click'],
        css_selector_allowlist: ['#practice-tab', '#review-tab', '#start-button'],
        capture_copied_text: false
      },
      mask_all_text: true,
      mask_all_element_attributes: true,
      disable_session_recording: true,
      capture_exceptions: false,
      enable_heatmaps: false,
      rageclick: false,
      capture_dead_clicks: false,
      disable_surveys: true,
      enable_recording_console_log: false,
      respect_dnt: true,
      before_send(event) {
        if (!event || !allowedEvents.has(event.event)) return null;
        const properties = event.properties || {};
        // No DOM content or form values, even if remote capture settings change.
        for (const key of ['$elements', '$elements_chain', '$set', '$set_once', '$ip']) delete properties[key];
        for (const key of Object.keys(properties)) {
          if (/(url|referrer|pathname)$/i.test(key) && typeof properties[key] === 'string' && properties[key].includes('://')) properties[key] = cleanUrl(properties[key]);
        }
        properties.app = 'mala-tablica';
        properties.is_test = test;
        event.properties = properties;
        return event;
      }
    });
    enabled = true;
  } catch { /* Missing storage, blocked scripts or offline use must not affect practice. */ }
})();
