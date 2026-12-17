// @vitest-environment node
import { describe, expect, it } from "vitest";
import { hashPassword } from "./password.js";

describe("hashPassword", () => {
  it("returns the same 64-character hex hash for the same text", async () => {
    const first = await hashPassword("demo1234");
    const second = await hashPassword("demo1234");

    expect(first).toHaveLength(64);
    expect(first).toBe(second);
  });

  it("returns different hashes for different texts", async () => {
    const first = await hashPassword("demo1234");
    const second = await hashPassword("other1234");

    expect(first).not.toBe(second);
  });
});
