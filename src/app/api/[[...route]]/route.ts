import { Hono } from "hono";

const app = new Hono().basePath("/api");

app.get("/", (c) => c.text("API Route /"));

app.get("/hello", (c) => c.text("API Route /hello"));
app.get("/hello/:name", (c) => c.text(`API Route /hello/${c.req.param("name")}`));

export const GET = app.fetch;
export const POST = app.fetch;
export const PUT = app.fetch;
export const DELETE = app.fetch;

export type HonoAppType = typeof app;
