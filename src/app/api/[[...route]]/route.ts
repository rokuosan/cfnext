import { getCloudflareContext } from "@opennextjs/cloudflare";
import { Hono } from "hono";
import { getNextAuth } from "../../../auth/auth";
import { getDrizzleDB } from "@/db/client";
import { Article } from "@/types";
import { articles } from "@/db/schema";
import { NextRequest } from "next/server";

type AppVariables = {
  db: ReturnType<typeof getDrizzleDB>;
  auth: ReturnType<typeof getNextAuth>;
};

type AppEnv = {
  Variables: AppVariables;
};

const app = new Hono<AppEnv>().basePath("/api")
  .use('*', (c, next) => {
    const ctx = getCloudflareContext();
    const db = getDrizzleDB(ctx.env.DB);
    c.set("db", db);
    return next()
  })
  .use('*', (c, next) => {
    const db = c.var.db;
    const auth = getNextAuth(db);
    c.set("auth", auth);
    return next();
  })
  .on(['GET', 'POST'], "/auth/**", (c) => {
    const {handlers} = c.var.auth;
    const { GET, POST } = handlers;
    const r = c.req.raw as NextRequest;
    return c.req.method === 'GET' ? GET(r) : POST(r);
  })
  .get("/", (c) => c.text("API Route /"))
  .get("/hello", (c) => c.text("API Route /hello"))
  .get("/hello/:name", (c) => c.text(`API Route /hello/${c.req.param("name")}`))
  .get("/protected/hello", async (c) => {
    const {auth} = c.var.auth;
    const session = await auth();
    return c.json(session)
  })
  .get("/users", async (c) => {
    const db = c.var.db;
    const result = await db.query.users.findMany();
    return c.json(result);
  })
  .get("/articles", async (c) => {
    const db = c.var.db;
    const result = await db.query.articles.findMany();
    const data = result.map((it) => ({
      id: it.id,
      title: it.title,
      content: it.content,
      created_at: `${it.createdAt}`,
    } as Article));
    console.log(data);
    return c.json(data);
  })
  .post("/articles", async (c) => {
    const { title, content } = await c.req.json();
    const db = c.var.db;
    const result = await db.insert(articles).values({ title, content }).returning();
    return c.json(result);
  });

export const GET = app.fetch;
export const POST = app.fetch;
export const PUT = app.fetch;
export const DELETE = app.fetch;

export type HonoAppType = typeof app;
