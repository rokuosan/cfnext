import { Article } from "@/types";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { Hono } from "hono";
import { auth } from "../auth/[...nextauth]/auth";

const app = new Hono().basePath("/api")
  .get("/", (c) => c.text("API Route /"))
  .get("/hello", (c) => c.text("API Route /hello"))
  .get("/hello/:name", (c) => c.text(`API Route /hello/${c.req.param("name")}`))

  .get("/protected/hello", async (c) => {
    const session = await auth()
    return c.json(session)
  })

  .get("/articles", async (c) => {
    const ctx = getCloudflareContext();
    const { results } = await ctx.env.DB.prepare("SELECT * FROM articles").all();

    return c.json(results as unknown as Article[]);
  })
  .post("/articles", async (c) => {
    const { title, content } = await c.req.json();

    const ctx = getCloudflareContext();
    const res = await ctx.env.DB.prepare("INSERT INTO articles (title, content) VALUES (?, ?)").bind(title, content).run();
    return c.json(res);
  });

export const GET = app.fetch;
export const POST = app.fetch;
export const PUT = app.fetch;
export const DELETE = app.fetch;

export type HonoAppType = typeof app;
