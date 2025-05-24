import { getCloudflareContext } from "@opennextjs/cloudflare";
import { Hono } from "hono";

const app = new Hono().basePath("/api");

app.get("/", (c) => c.text("API Route /"));

app.get("/hello", (c) => c.text("API Route /hello"));
app.get("/hello/:name", (c) => c.text(`API Route /hello/${c.req.param("name")}`));

app.get("/articles", async (c) => {
  const ctx = getCloudflareContext();
  const {results} = await ctx.env.DB.prepare("SELECT * FROM articles").all();
  return c.json(results);
});

app.post("/articles", async (c) => {
  const {title, content} = await c.req.json();

  const ctx = getCloudflareContext();
  const res = await ctx.env.DB.prepare("INSERT INTO articles (title, content) VALUES (?, ?)").bind(title, content).run();
  return c.json(res);
});

export const GET = app.fetch;
export const POST = app.fetch;
export const PUT = app.fetch;
export const DELETE = app.fetch;

export type HonoAppType = typeof app;
