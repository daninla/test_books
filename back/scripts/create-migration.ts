import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const migrationName = process.argv[2];

if (!migrationName || !/^[a-z][a-z0-9-]*$/.test(migrationName)) {
  throw new Error(
    "Provide a migration name using lowercase letters, digits, and hyphens (for example: create-users).",
  );
}

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const migrationsDirectory = path.resolve(scriptDirectory, "../src/db/migrations");
const timestamp = new Date().toISOString().replace(/[-:.TZ]/g, "").slice(0, 14);
const migrationPath = path.join(
  migrationsDirectory,
  `${timestamp}-${migrationName}.ts`,
);

const template = `import type { Migration } from "../umzug.js";

export const up: Migration = async ({ context: queryInterface }) => {
  // Add the schema change here.
};

export const down: Migration = async ({ context: queryInterface }) => {
  // Revert the schema change here.
};
`;

await mkdir(migrationsDirectory, { recursive: true });
await writeFile(migrationPath, template, { flag: "wx" });
console.info(`Created migration: ${path.relative(process.cwd(), migrationPath)}`);
