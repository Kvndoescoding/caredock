import globals from "globals";
import pluginJs from "@eslint/js";
import tseslint from "typescript-eslint";
import pluginReactConfig from "eslint-plugin-react/configs/recommended.js";
import { fixupConfigRules } from "@eslint/js/dist/configs/eslint-recommended";


export default [
  {files: ["**/*.{js,mjs,cjs,ts,jsx,tsx}"]},
  {languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } }, globals: globals.browser }},
  pluginJs.configs.recommended,
  ...tseslint.configs.recommended,
  ...fixupConfigRules(pluginReactConfig),
  {
    rules: {
      // Turn off general ESLint rules that might conflict with Prettier or React best practices
      "no-unused-vars": "off", // Prefer TypeScript's noUnusedLocals
      "no-undef": "off", // Handled by TypeScript
      "no-console": "warn", // Warn about console logs in development
      "react/react-in-jsx-scope": "off", // Not needed for React 17+ with new JSX transform
      "react/prop-types": "off", // Not needed with TypeScript
      "react/display-name": "off", // Allow anonymous functional components
      "react/no-unescaped-entities": "off", // Allow apostrophes and other entities
      "@typescript-eslint/no-unused-vars": "off", // Prefer TypeScript's noUnusedLocals
      "@typescript-eslint/no-explicit-any": "off", // Allow any for flexibility in hackathon context
      "@typescript-eslint/ban-ts-comment": "off", // Allow ts-ignore for quick fixes
      "@typescript-eslint/no-this-alias": "off", // Allow 'this' alias
      "@typescript-eslint/ban-types": "off", // Allow common types like {}
    }
  }
];
