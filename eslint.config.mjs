import { defineConfig } from "eslint/config";
import next from "eslint-config-next";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default defineConfig([
    {
        ignores: [
            ".next/**",
            "dist/**",
            "public/**",
            "node_modules/**",
            "prisma/**",
            "vite.config.ts",
            "src/App.tsx",
            "src/main.tsx",
        ],
    },
    {
        extends: [...next],
        rules: {
            "react-hooks/set-state-in-effect": "off",
        },
    },
]);
