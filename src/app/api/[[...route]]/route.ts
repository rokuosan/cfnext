import { Article } from "@/types";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { Hono } from "hono";
import { authHandler, initAuthConfig, verifyAuth } from "@hono/auth-js";
import GitHub from "@auth/core/providers/github";

const app = new Hono().basePath("/api")
  .use('*', initAuthConfig(() => ({
      secret: process.env.AUTH_SECRET,
      providers: [
        GitHub({
          clientId: process.env.GITHUB_ID,
          clientSecret: process.env.GITHUB_SECRET,
        }),
      ],
      basePath: "/api/auth",
    }))
  )
  .use('/auth/*', authHandler())
  .use('/protected/*', verifyAuth())
  .get('/protected/hello', async (c) => {
    const auth = c.get('authUser');
    return c.json(auth)
  })
  .get("/", (c) => c.text("API Route /"))
  .get("/hello", (c) => c.text("API Route /hello"))
  .get("/hello/:name", (c) => c.text(`API Route /hello/${c.req.param("name")}`))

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
