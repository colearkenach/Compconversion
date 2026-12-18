import js from '@eslint/js'
import pluginVue from 'eslint-plugin-vue'
import tseslint from 'typescript-eslint'
import vueTsEslintConfig from '@vue/eslint-config-typescript'
import prettierConfig from 'eslint-config-prettier'

export default [
  { ignores: ['dist/**', 'coverage/**', 'node_modules/**', 'public/**', 'dev-dist/**'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  ...pluginVue.configs['flat/recommended'],
  ...vueTsEslintConfig(),
  {
    files: ['src/**/*.{ts,vue}'],
    rules: {
      '@typescript-eslint/no-explicit-any': 'warn',
      '@typescript-eslint/no-unused-vars': [
        'warn',
        { varsIgnorePattern: '^_', argsIgnorePattern: '^_' },
      ],
      'vue/multi-word-component-names': 'off',
      'vue/no-v-html': 'error',
      'vue/valid-v-slot': 'off',
      // Character objects live in the Pinia store; editor components edit them in place.
      'vue/no-mutating-props': 'off',
      'vue/no-restricted-syntax': [
        'error',
        {
          selector: 'VOnExpression > *:nth-child(2)',
          message:
            "Multi-statement inline handler. Prettier runs with semi:false and will split this across lines and strip the ';' separators, producing a template that no longer compiles. Extract the body into a named function.",
        },
      ],
    },
  },
  prettierConfig,
]
