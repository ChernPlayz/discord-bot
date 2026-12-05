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
    plugins: [
      "eslint",
      "typescript",
      "unicorn",
      "oxc",
      "promise",
      "import",
      "vitest",
      "react",
      "jsx-a11y",
      "nextjs",
    ],
    categories: {
      correctness: "error",
      suspicious: "warn",
    },
    env: {
      builtin: true,
      browser: true,
      node: true,
    },
    options: {
      typeAware: true,
      typeCheck: true,
    },
    ignorePatterns: [".next/**", "out/**", "build/**", "next-env.d.ts", "node_modules/**"],
    rules: {
      // Vite+
      "vite-plus/prefer-vite-plus-imports": "error",

      // Async & Promises
      "@typescript-eslint/no-floating-promises": "error",
      "@typescript-eslint/no-misused-promises": [
        "error",
        { checksVoidReturn: { attributes: false } }, // Allows async onClick / onSubmit in JSX
      ],
      "@typescript-eslint/await-thenable": "error",
      "promise/param-names": "warn",

      // TS Safety
      "@typescript-eslint/no-explicit-any": "warn",
      "@typescript-eslint/consistent-type-imports": ["warn", { prefer: "type-imports" }],
      "@typescript-eslint/restrict-template-expressions": "off",

      // Module & Imports
      "unicorn/prefer-node-protocol": "warn",
      "import/no-duplicates": "warn",
      "import/no-cycle": "warn",
      "import/no-unassigned-import": ["warn", { allow: ["**/*.css"] }],

      // JS Practices
      "eqeqeq": ["error", "always"],
      "prefer-const": "warn",
      "no-unused-vars": ["warn", { argsIgnorePattern: "^_", varsIgnorePattern: "^_" }],
      "no-console": "off",

      // React & Next.js
      "react/react-in-jsx-scope": "off",
      "react/rules-of-hooks": "error",
      "react/exhaustive-deps": "warn",
      "react/jsx-key": "error",
      "react/no-unescaped-entities": "error",
      "nextjs/no-html-link-for-pages": "error",
      "nextjs/no-img-element": "error",
      "nextjs/no-sync-scripts": "error",
      "nextjs/inline-script-id": "error",
      "nextjs/no-assign-module-variable": "error",
      "nextjs/no-document-import-in-page": "error",
      "nextjs/no-duplicate-head": "error",
      "nextjs/no-head-import-in-document": "error",
      "nextjs/no-script-component-in-head": "error",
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
    environment: "jsdom",
    globals: true,
    include: ["src/**/*.test.{ts,tsx}"],
  },
});