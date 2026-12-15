import { execSync } from "node:child_process";
import { desiredProvider } from "./sync-provider.mjs";

if (desiredProvider() === "postgresql") {
  execSync("npx prisma db push --skip-generate", { stdio: "inherit" });
}
