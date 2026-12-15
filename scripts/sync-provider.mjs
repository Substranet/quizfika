import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const schemaPath = path.join(process.cwd(), "prisma", "schema.prisma");

export function desiredProvider(databaseUrl = process.env.DATABASE_URL || "") {
  if (
    databaseUrl.startsWith("postgres://") ||
    databaseUrl.startsWith("postgresql://")
  ) {
    return "postgresql";
  }
  return "sqlite";
}

export function syncProvider() {
  const provider = desiredProvider();
  const schema = fs.readFileSync(schemaPath, "utf8");
  const next = schema.replace(
    /(datasource\s+db\s*\{[^}]*?provider\s*=\s*")(?:sqlite|postgresql)(")/s,
    `$1${provider}$2`,
  );
  if (next === schema && !schema.includes(`provider = "${provider}"`)) {
    throw new Error("Could not update the Prisma datasource provider.");
  }
  if (next !== schema) fs.writeFileSync(schemaPath, next);
  return provider;
}

const isMain =
  process.argv[1] &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isMain) {
  const provider = syncProvider();
  console.log(`Prisma provider set to ${provider}`);
}
