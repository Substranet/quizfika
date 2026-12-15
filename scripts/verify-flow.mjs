import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();
const base = process.env.APP_URL || "http://127.0.0.1:3000";

function client() {
  const cookies = new Map();
  return {
    async fetch(path, init = {}) {
      const headers = new Headers(init.headers);
      if (init.body) headers.set("content-type", "application/json");
      const cookie = [...cookies.entries()].map(([key, value]) => `${key}=${value}`).join("; ");
      if (cookie) headers.set("cookie", cookie);
      const response = await fetch(`${base}${path}`, { ...init, headers });
      for (const line of response.headers.getSetCookie()) {
        const [pair] = line.split(";");
        const eq = pair.indexOf("=");
        cookies.set(pair.slice(0, eq).trim(), pair.slice(eq + 1));
      }
      const data = await response.json().catch(() => ({}));
      return { status: response.status, data };
    },
  };
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

async function playPerfect(api, category, difficulty) {
  const started = await api.fetch("/api/quiz/start", {
    method: "POST",
    body: JSON.stringify({ category, difficulty, timed: true }),
  });
  assert(started.status === 201, `start failed ${started.status} ${JSON.stringify(started.data)}`);
  let play = started.data;
  let guard = 0;
  while (play.status !== "completed" && guard < 12) {
    guard += 1;
    const question = play.question;
    assert(question, "missing question");
    const row = await prisma.quizAnswer.findUnique({ where: { id: question.id } });
    assert(row, "answer row missing");
    assert(!question.options.includes === undefined || question.prompt, "prompt missing");
    assert(!("correctAnswer" in question), "correct answer leaked to the client");
    const answered = await api.fetch(`/api/quiz/${play.attemptId}/answer`, {
      method: "POST",
      body: JSON.stringify({ questionId: question.id, choice: row.correctAnswer }),
    });
    assert(answered.status === 200, `answer failed ${answered.status} ${JSON.stringify(answered.data)}`);
    play = answered.data;
  }
  assert(play.status === "completed", "quiz did not finish");
  const results = await api.fetch(`/api/quiz/${play.attemptId}/results`);
  assert(results.status === 200, "results missing");
  assert(results.data.correctCount === 10, `expected 10 correct, got ${results.data.correctCount}`);
  assert(results.data.score > 1000, `score too low for a fast perfect round: ${results.data.score}`);
  return results.data;
}

async function main() {
  const anon = client();
  const blocked = await anon.fetch("/api/quiz/start", {
    method: "POST",
    body: JSON.stringify({ category: "history", difficulty: "easy", timed: true }),
  });
  assert(blocked.status === 401, "anonymous start should be unauthorized");

  const guest = client();
  const nick = await guest.fetch("/api/auth/guest", {
    method: "POST",
    body: JSON.stringify({ nickname: "Linnea" }),
  });
  assert(nick.status === 201 && nick.data.user.isGuest, "guest signup failed");

  const perfect = await playPerfect(guest, "science", "easy");
  console.log(`Perfect science/easy score ${perfect.score} from ${perfect.source}`);

  const board = await anon.fetch("/api/leaderboard?category=science&difficulty=easy");
  assert(board.status === 200, "leaderboard failed");
  assert(
    board.data.rows.some((row) => row.name === "Linnea" && row.score === perfect.score),
    "leaderboard missing guest score",
  );

  const email = `linnea.${Date.now()}@quizfika.app`;
  const upgraded = await guest.fetch("/api/auth/signup", {
    method: "POST",
    body: JSON.stringify({ name: "Linnea Berg", email, password: "fika1234" }),
  });
  assert(upgraded.status === 200 && upgraded.data.user.isGuest === false, "guest upgrade failed");

  const history = await guest.fetch("/api/history");
  assert(history.status === 200, "history failed");
  assert(
    history.data.attempts.some((attempt) => attempt.score === perfect.score),
    "history missing upgraded score",
  );

  const renamed = await anon.fetch("/api/leaderboard?category=science&difficulty=easy");
  assert(
    renamed.data.rows.some((row) => row.name === "Linnea Berg" && row.score === perfect.score),
    "leaderboard did not follow the upgraded name",
  );

  await guest.fetch("/api/auth/signout", { method: "POST" });
  const signedOut = await guest.fetch("/api/auth/me");
  assert(signedOut.data.user === null, "sign out failed");

  const again = client();
  const signedIn = await again.fetch("/api/auth/signin", {
    method: "POST",
    body: JSON.stringify({ email, password: "fika1234" }),
  });
  assert(signedIn.status === 200 && signedIn.data.user.name === "Linnea Berg", "sign in failed");

  const second = await playPerfect(again, "history", "hard");
  console.log(`Perfect history/hard score ${second.score} from ${second.source}`);
  const historyAfter = await again.fetch("/api/history");
  assert(historyAfter.data.attempts.length >= 2, "expected two saved quizzes");
  assert(historyAfter.data.bests.some((best) => best.category === "history"), "missing history best");

  const demo = client();
  const demoIn = await demo.fetch("/api/auth/signin", {
    method: "POST",
    body: JSON.stringify({ email: "demo@quizfika.app", password: "fika1234" }),
  });
  assert(demoIn.status === 200, "demo sign in failed");
  console.log("Core flows passed");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
