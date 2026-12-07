import tseslint from 'typescript-eslint';
import neostandard from 'neostandard';
import { defineConfig } from 'eslint/config';
import eslintConfigPrettier from 'eslint-config-prettier';

export default defineConfig([
    {
        files: ['**/*.{js,mjs,cjs,ts,mts,cts}']
    },
    {
        
        ignores: [
            // Leave old years alone
            '**/2025/**',
            'dist/'
        ]
    },
    neostandard({ ts: true }),
    tseslint.configs.recommendedTypeChecked,
    eslintConfigPrettier,
    {
        languageOptions: {
            parserOptions: {
                projectService: true
            }
        }
    },
]);
