import path from "node:path";
import { defineConfig } from "vite-plus";

export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  staged: {
    "*": "vp check --fix",
  },
  lint: {
    jsPlugins: [{ name: "vite-plus", specifier: "vite-plus/oxlint-plugin" }],
    plugins: ["eslint", "typescript", "unicorn", "oxc", "node", "promise", "import", "vitest"],
    categories: {
      correctness: "error",
      suspicious: "warn",
    },
    options: {
      typeAware: true,
      typeCheck: true,
    },
    ignorePatterns: ["dist/**", "node_modules/**"],
    rules: {
      // Vite+
      "vite-plus/prefer-vite-plus-imports": "error",

      // Async & Promises
      "@typescript-eslint/no-floating-promises": "error",
      "@typescript-eslint/no-misused-promises": "error",
      "@typescript-eslint/await-thenable": "error",
      "promise/param-names": "warn",

      // TS Safety
      "@typescript-eslint/no-explicit-any": "warn",
      "@typescript-eslint/consistent-type-imports": ["warn", { prefer: "type-imports" }],
      "@typescript-eslint/restrict-template-expressions": "off",
      "@typescript-eslint/no-unsafe-class-instance-assignment": "off",

      // Module & Node Imports
      "unicorn/prefer-node-protocol": "warn",
      "import/no-duplicates": "warn",
      "import/no-cycle": "warn",

      // JS Practices
      "eqeqeq": ["error", "always"],
      "prefer-const": "warn",
      "no-unused-vars": ["warn", { argsIgnorePattern: "^_" }],

      // Runtime Overrides
      "no-process-exit": "off",
      "no-console": "off",
    },
  },
  fmt: {
    arrowParens: "always",
    bracketSameLine: false,
    bracketSpacing: true,
    htmlWhitespaceSensitivity: "css",
    insertFinalNewline: false,
    printWidth: 100,
    quoteProps: "consistent",
    semi: true,
    singleAttributePerLine: true,
    singleQuote: false,
    sortImports: {
      ignoreCase: false,
      internalPattern: ["~/", "@/", "#"],
      newlinesBetween: false,
      order: "asc",
      partitionByNewline: true,
    },
    sortPackageJson: {
      sortScripts: false,
    },
    tabWidth: 2,
    trailingComma: "all",
    useTabs: false,
  },
  test: {
    include: ["src/scripts/validate-commands.ts", "src/**/*.test.ts"],
  },
});