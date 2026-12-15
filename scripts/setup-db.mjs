import { execSync } from "node:child_process";
import { syncProvider } from "./sync-provider.mjs";

const provider = syncProvider();
execSync("npx prisma generate", { stdio: "inherit" });

if (provider === "postgresql") {
  execSync("npx prisma db push --skip-generate", { stdio: "inherit" });
} else {
  execSync("npx prisma migrate deploy", { stdio: "inherit" });
}

if (process.env.SEED_ON_BOOT === "true") {
  execSync("npx prisma db seed", { stdio: "inherit" });
}
