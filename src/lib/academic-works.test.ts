import assert from "node:assert/strict";
import { test } from "node:test";
import { getSortedResearch, getValidatedPortfolio } from "./academic-works";

test("validates research years while allowing unknown years", () => {
  const data = structuredClone(getValidatedPortfolio());
  const [entry] = data.research;

  entry.cvYear = null;
  assert.doesNotThrow(() => getValidatedPortfolio(data));

  entry.cvYear = 2024.5;
  assert.throws(() => getValidatedPortfolio(data), /Invalid cvYear for "research-01"/);

  entry.cvYear = 2024;
  entry.publicationYear = 24;
  assert.throws(() => getValidatedPortfolio(data), /Invalid publicationYear for "research-01"/);
});

test("rejects missing and duplicate featured work references", () => {
  const data = structuredClone(getValidatedPortfolio());
  const [featuredId] = data.featuredWorkIds;

  data.featuredWorkIds = ["missing-work"];
  assert.throws(() => getValidatedPortfolio(data), /does not match any work entry/);

  data.featuredWorkIds = [featuredId, featuredId];
  assert.throws(() => getValidatedPortfolio(data), /Duplicate featured work reference/);
});

test("sorts research by CV year with stable ties and unknown years last", () => {
  const entries = [
    { id: "unknown", title: "Unknown year" },
    { id: "published", title: "Publication year only", publicationYear: 2024 },
    { id: "cv-year", title: "Different publication year", cvYear: 2024, publicationYear: 2025 },
    { id: "latest", title: "Latest CV year", cvYear: 2025, publicationYear: 2023 },
  ];

  assert.deepEqual(
    getSortedResearch(entries).map(({ id }) => id),
    ["latest", "published", "cv-year", "unknown"]
  );
});
