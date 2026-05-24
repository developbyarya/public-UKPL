import { dirname } from "path";
import { fileURLToPath } from "url";
import { FlatCompat } from "@eslint/eslintrc";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname,
});

const eslintConfig = [
  ...compat.extends("next/core-web-vitals", "next/typescript"),
  {
    rules: {
      "@typescript-eslint/no-explicit-any": "off",
      "@typescript-eslint/no-unused-vars": "off",
      "@typescript-eslint/no-wrapper-object-types": "off",
      "@typescript-eslint/no-wrapper-array-types": "off",
      "@typescript-eslint/no-wrapper-function-types": "off",
      "@typescript-eslint/no-wrapper-promise-types": "off",
      "@typescript-eslint/no-wrapper-date-types": "off",
      "@typescript-eslint/no-wrapper-regexp-types": "off",
      "@typescript-eslint/no-wrapper-symbol-types": "off",
      "@typescript-eslint/no-wrapper-boolean-types": "off",
      "react/display-name": "off",
    }
  }
];

export default eslintConfig;
