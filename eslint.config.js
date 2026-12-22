// Finds likely mistakes (unknown names, unused code, accidental ==). Not a style guide.
import js from "@eslint/js";
import globals from "globals";

export default [
  { ignores: ["dist/"] },
  js.configs.recommended,
  { rules: { eqeqeq: ["error", "always", { null: "ignore" }], "no-var": "error", "prefer-const": "error" } },
  { files: ["src/**/*.js"], languageOptions: { globals: globals.browser } },
  { files: ["**/*.mjs"], languageOptions: { globals: globals.node } },
  {
    // Loaded into one page as plain scripts, so they use each other's names
    files: ["tests/*.js"],
    languageOptions: {
      sourceType: "script",
      globals: { ...globals.browser, ICONS: "readonly", scenario: "readonly", wait: "readonly", climate: "readonly", ZONE: "readonly" },
    },
    rules: { "no-redeclare": ["error", { builtinGlobals: false }], "no-unused-vars": ["error", { varsIgnorePattern: "^(scenario|runScenario|showSample|ZONE|climate|wait)$" }] },
  },
];
