import { describe, expect, it } from "vitest";
import type { ClientModule } from "../../api/client-modules.ts";
import { filterModules } from "./module-look.ts";

const module = (key: string, name: string, category: ClientModule["category"], active: boolean, submodules: string[] = []): ClientModule => ({
  key,
  name,
  summary: "",
  adminOnly: false,
  category,
  active,
  installed: active,
  allowed: true,
  installNote: null,
  removeNote: "",
  submodules: submodules.map((sub) => ({ key: `${key}.${sub}`, name: sub, summary: "", active, installed: active, allowed: true })),
});

const modules = [module("shop", "E-Commerce", "business", false, ["Gift cards"]), module("chatbot", "AI Chatbot", "ai", true)];
const keys = (list: ClientModule[]) => list.map((item) => item.key);

describe("apps list", () => {
  it("filters by category and by what is installed", () => {
    expect(keys(filterModules(modules, "all", ""))).toEqual(["shop", "chatbot"]);
    expect(keys(filterModules(modules, "business", ""))).toEqual(["shop"]);
    expect(keys(filterModules(modules, "installed", ""))).toEqual(["chatbot"]);
  });

  it("finds a module by one of its features", () => {
    expect(keys(filterModules(modules, "all", " gift "))).toEqual(["shop"]);
    expect(filterModules(modules, "ai", "gift")).toEqual([]);
  });
});
