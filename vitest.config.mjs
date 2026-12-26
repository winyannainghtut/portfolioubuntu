import { defineConfig } from 'vitest/config';

export default defineConfig({
    // JSX lives in .js files here
    oxc: {
        include: /\.[jt]sx?$/,
        exclude: /node_modules/,
        lang: 'jsx',
        jsx: { runtime: 'automatic' },
    },
    test: {
        environment: 'jsdom',
        include: ['tests/unit/**/*.test.js'],
        setupFiles: ['tests/unit/setup.js'],
        restoreMocks: true,
        unstubEnvs: true,
        // The other pools load Vitest twice on Windows when the shell's cwd has a lowercase
        // drive letter ("d:\..."), failing every suite
        pool: 'vmThreads',
    },
});
