import { hc } from "hono/client";
import { HonoAppType } from "./route";

export const apiClient = hc<HonoAppType>("/");
