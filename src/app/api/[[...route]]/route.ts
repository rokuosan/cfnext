import { getCloudflareContext } from "@opennextjs/cloudflare";
import { Hono } from "hono";
import { getNextAuth } from "../../../auth/auth";
import { getDrizzleDB } from "@/db/client";
import { Article } from "@/types";
import { articles, users } from "@/db/schema";
import { NextRequest } from "next/server";
import { eq } from "drizzle-orm";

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
    const user = await db.select().from(users).where(eq(users.id, result[0]?.userId?? ''));
    console.log(result);
    const data = result.map((it) => ({
      id: it.id,
      title: it.title,
      content: it.content,
      created_at: `${it.createdAt}`,
      author_name: it.userId ? user[0].name : "Unknown",
    } as Article));
    console.log(data);
    return c.json(data);
  })
  .post("/articles", async (c) => {
    const { auth } = c.var.auth;
    const session = await auth();
    if (!session?.user?.id) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const body = await c.req.formData();

    const db = c.var.db;
    const result = await db.insert(articles).values({
      title: body.get("title") as string,
      content: body.get("content") as string,
      userId: session.user.id,
    }).returning();

    return c.json(result[0]);
  });

export const GET = app.fetch;
export const POST = app.fetch;
export const PUT = app.fetch;
export const DELETE = app.fetch;

export type HonoAppType = typeof app;
