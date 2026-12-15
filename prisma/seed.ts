import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("fika1234", 10);
  const user = await prisma.user.upsert({
    where: { email: "demo@quizfika.app" },
    update: { name: "Demo Fika", passwordHash, isGuest: false },
    create: {
      email: "demo@quizfika.app",
      name: "Demo Fika",
      passwordHash,
      isGuest: false,
    },
  });
  console.log(`Seeded demo account ${user.email}`);
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error: unknown) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
