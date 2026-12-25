import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";
import ts from "typescript";

const read = (file) => readFileSync(new URL("../" + file, import.meta.url), "utf8");
const archived = JSON.parse(read("src/content/legacy-articles.json"));
const imported = read("studio/migrations/articles.ndjson").trim().split("\n").map(JSON.parse);
const source = ts.transpileModule(read("src/lib/articles.ts"), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, esModuleInterop: true },
}).outputText;

function loadArticles(env = {}, fetch = () => { throw new Error("Unexpected request"); }) {
  const exports = {};
  vm.runInNewContext(source, {
    exports, URL, AbortSignal, Intl, Date,
    process: { env },
    fetch,
    require: (name) => {
      if (name === "react") return { cache: (fn) => fn };
      if (name === "@/content/legacy-articles.json") return archived;
      throw new Error("Unexpected dependency");
    },
  });
  return exports;
}

test("all historical articles are imported without changing the saved data", () => {
  assert.deepEqual(imported, archived);
  assert.deepEqual(archived.map((article) => article.slug.current),
    ["proxenetisme-hotelier", "reprise-activite", "pacte-associes"]);
  assert.deepEqual(archived.map((article) => article.body.length), [18, 40, 33]);
});

test("disabled CMS keeps the three existing articles and unknown slugs return null", async () => {
  const api = loadArticles();
  assert.equal((await api.getPublishedArticles()).length, 3);
  assert.equal((await api.getPublishedArticle("pacte-associes")).slug.current, "pacte-associes");
  assert.equal(await api.getPublishedArticle("unknown-article"), null);
});

test("enabled CMS requests only published content, bypasses cache, never restores unpublished legacy articles", async () => {
  const requests = [];
  const api = loadArticles({ SANITY_ARTICLES_ENABLED: "true", SANITY_PROJECT_ID: "testproject" },
    async (url, opts) => {
      requests.push({url, opts});
      return {ok: true, json: async () => ({result: url.searchParams.has("$slug") ? null : []})};
    });
  assert.equal((await api.getPublishedArticles()).length, 0);
  assert.equal(await api.getPublishedArticle("pacte-associes"), null);
  assert.equal(await api.getPublishedArticle("../draft"), null);
  assert.equal(requests.length, 2);
  for (const {url, opts} of requests) {
    assert.equal(url.searchParams.get("perspective"), "published");
    assert.equal(opts.cache, "no-store");
    assert.equal(url.hostname, "testproject.api.sanity.io");
  }
  assert.equal(requests[1].url.searchParams.get("$slug"), JSON.stringify("pacte-associes"));
});

test("latest publications are listed first; historical articles keep their original order", async () => {
  const historical = archived.map((a) => ({...a, publishedAt: null}));
  const newArticle = {...archived[0], _id:"new-article", slug:{current:"new-article"}, publishedAt:"2026-12-25", legacyOrder:null};
  const api = loadArticles({VERCEL_ENV:"production"}, async (url) => {
    assert.equal(url.pathname, "/v2025-02-19/data/query/production");
    assert.equal(url.hostname, "wgz2ctrz.api.sanity.io");
    return {ok:true, json:async () => ({result:[...historical,newArticle]})};
  });
  assert.equal((await api.getPublishedArticles())[0]._id, "new-article");
  assert.deepEqual((await api.getPublishedArticles()).slice(1).map(a=>a._id), historical.map(a=>a._id));
  assert.equal(loadArticles({VERCEL_ENV:"production",SANITY_ARTICLES_ENABLED:"false"}).isCmsEnabled(),false);
});
