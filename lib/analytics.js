// Google Analytics 4. Every function is a no-op unless NEXT_PUBLIC_GA_TRACKING_ID
// was set at build time (static export: the value is inlined).
import ReactGA from 'react-ga4';

const TRACKING_ID = process.env.NEXT_PUBLIC_GA_TRACKING_ID;
let initialised = false;

// Returns whether analytics is on. Safe to call repeatedly: a child's componentDidMount
// can run before anything else has initialised it.
export function initAnalytics() {
    if (!TRACKING_ID || typeof window === 'undefined') return false;
    if (!initialised) {
        ReactGA.initialize(TRACKING_ID);
        initialised = true;
    }
    return true;
}

export function trackPage(path, title) {
    if (initAnalytics()) ReactGA.send({ hitType: 'pageview', page: path, title });
}

export function trackEvent(category, action) {
    if (initAnalytics()) ReactGA.event({ category, action });
}
