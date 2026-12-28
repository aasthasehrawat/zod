import { expect, test } from "vitest";

import * as z from "zod/v4";

// A request body can carry any object where the schema expects a number. These checks used to run
// whenever `length`/`size` was merely present, and comparing that object with a number threw out of
// safeParse instead of reporting a validation failure.
const unprintable = { toString: 1, valueOf: 1 };
const badLength = { length: unprintable };
const badSize = { size: unprintable };

test("length checks report invalid_type instead of throwing on a non-numeric length", () => {
  const schemas = [
    z.string().min(1),
    z.string().max(5),
    z.string().length(2),
    z.array(z.string()).min(1),
    z.array(z.string()).max(5),
  ];

  for (const schema of schemas) {
    const result = schema.safeParse(badLength);
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.code).toBe("invalid_type");
  }
});

test("size checks report invalid_type instead of throwing on a non-numeric size", () => {
  const schemas = [
    z.set(z.string()).min(1),
    z.set(z.string()).max(2),
    z.map(z.string(), z.string()).min(1),
  ];

  for (const schema of schemas) {
    const result = schema.safeParse(badSize);
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.code).toBe("invalid_type");
  }
});

test("length and size checks still run on values that carry a real count", () => {
  expect(z.string().min(3).safeParse("ab").success).toBe(false);
  expect(z.string().min(3).safeParse("abc").success).toBe(true);
  expect(z.array(z.string()).max(1).safeParse(["a", "b"]).success).toBe(false);
  expect(z.set(z.string()).min(2).safeParse(new Set(["a"])).success).toBe(false);
});
