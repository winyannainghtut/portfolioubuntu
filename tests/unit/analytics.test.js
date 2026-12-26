import { beforeEach, describe, expect, it, vi } from 'vitest';

const ga = vi.hoisted(() => ({ initialize: vi.fn(), send: vi.fn(), event: vi.fn() }));
vi.mock('react-ga4', () => ({ default: ga }));

// The tracking id is read when the module loads
const load = async (trackingId) => {
    vi.resetModules();
    vi.stubEnv('NEXT_PUBLIC_GA_TRACKING_ID', trackingId);
    return import('../../lib/analytics');
};

beforeEach(() => vi.clearAllMocks());

describe('analytics', () => {
    it('does nothing without a tracking id', async () => {
        const analytics = await load('');
        analytics.initAnalytics();
        analytics.trackPage('/blog', 'Blog');
        analytics.trackEvent('Blog', 'Read');
        expect(ga.initialize).not.toHaveBeenCalled();
        expect(ga.send).not.toHaveBeenCalled();
        expect(ga.event).not.toHaveBeenCalled();
    });

    it('initialises once and forwards page views and events', async () => {
        const analytics = await load('G-TEST');
        analytics.trackPage('/blog', 'Blog');
        analytics.initAnalytics();
        analytics.trackEvent('Blog', 'Read');
        expect(ga.initialize).toHaveBeenCalledExactlyOnceWith('G-TEST');
        expect(ga.send).toHaveBeenCalledExactlyOnceWith({ hitType: 'pageview', page: '/blog', title: 'Blog' });
        expect(ga.event).toHaveBeenCalledExactlyOnceWith({ category: 'Blog', action: 'Read' });
    });
});
