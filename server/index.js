import express from "express";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const app = express();
const port = Number(process.env.PORT) || 4000;
const currentDirectory = path.dirname(fileURLToPath(import.meta.url));
const dataDirectory = path.join(currentDirectory, "data");
const dataFile = path.join(dataDirectory, "greetings.json");

const occasions = new Set([
  "Diwali",
  "Pongal / Sankranti",
  "Holi",
  "Eid Mubarak",
  "Birthday",
  "Friendship",
  "Congratulations",
  "Thank You",
]);
const themes = new Set(["royal", "rangoli", "lotus", "minimal"]);

app.use(express.json({ limit: "20kb" }));

async function readGreetings() {
  const contents = await readFile(dataFile, "utf8");
  return JSON.parse(contents);
}

async function writeGreetings(greetings) {
  await writeFile(dataFile, `${JSON.stringify(greetings, null, 2)}\n`, "utf8");
}

app.get("/api/health", (_request, response) => {
  response.json({ status: "ok" });
});

app.get("/api/greetings", async (_request, response, next) => {
  try {
    const greetings = await readGreetings();
    response.json(greetings.sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
  } catch (error) {
    next(error);
  }
});

app.post("/api/greetings", async (request, response, next) => {
  const { name, occasion, message, theme } = request.body ?? {};

  if (
    typeof name !== "string" ||
    !name.trim() ||
    name.trim().length > 80 ||
    !occasions.has(occasion) ||
    typeof message !== "string" ||
    !message.trim() ||
    message.trim().length > 1000 ||
    !themes.has(theme)
  ) {
    return response.status(400).json({
      error: "Please provide a name, supported occasion, message, and theme.",
    });
  }

  try {
    const greetings = await readGreetings();
    const greeting = {
      id: randomUUID(),
      name: name.trim(),
      occasion,
      message: message.trim(),
      theme,
      createdAt: new Date().toISOString(),
    };
    greetings.push(greeting);
    await writeGreetings(greetings);
    response.status(201).json(greeting);
  } catch (error) {
    next(error);
  }
});

app.delete("/api/greetings/:id", async (request, response, next) => {
  try {
    const greetings = await readGreetings();
    const remaining = greetings.filter((greeting) => greeting.id !== request.params.id);
    if (remaining.length === greetings.length) {
      return response.status(404).json({ error: "Greeting not found." });
    }
    await writeGreetings(remaining);
    response.status(204).end();
  } catch (error) {
    next(error);
  }
});

app.use((error, _request, response, _next) => {
  console.error(error);
  response.status(500).json({ error: "The greeting service could not complete the request." });
});

await mkdir(dataDirectory, { recursive: true });
try {
  await readFile(dataFile, "utf8");
} catch (error) {
  if (error.code !== "ENOENT") throw error;
  await writeFile(dataFile, "[]\n", "utf8");
}

app.listen(port, () => {
  console.log(`Greeting API listening at http://localhost:${port}`);
});
