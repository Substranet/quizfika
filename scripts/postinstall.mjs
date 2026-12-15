import { execSync } from "node:child_process";

process.env.DATABASE_URL ||= "file:./dev.db";
execSync("npx prisma generate", {
  stdio: "inherit",
  env: process.env,
});
