import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';

const eslintConfig = defineConfig([
    ...nextVitals,
    {
        rules: {
            'react/no-unescaped-entities': 'off',
            'react-hooks/exhaustive-deps': 'warn',
            '@next/next/no-img-element': 'off',
        },
    },
    globalIgnores([
        '.next/**',
        'out/**',
        'node_modules/**',
        'workers/**',
        'playwright-report/**',
        'test-results/**',
    ]),
]);

export default eslintConfig;
