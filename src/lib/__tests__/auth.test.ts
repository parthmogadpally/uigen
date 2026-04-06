import { describe, test, expect, vi, beforeEach } from "vitest";

vi.mock("server-only", () => ({}));

const mockCookieSet = vi.fn();
vi.mock("next/headers", () => ({
  cookies: vi.fn(() => Promise.resolve({ set: mockCookieSet })),
}));

import { createSession } from "@/lib/auth";

describe("createSession", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test("sets the auth-token cookie", async () => {
    await createSession("user123", "test@example.com");

    expect(mockCookieSet).toHaveBeenCalledOnce();
    const [name] = mockCookieSet.mock.calls[0];
    expect(name).toBe("auth-token");
  });

  test("token is a signed JWT (three-part format)", async () => {
    await createSession("user123", "test@example.com");

    const [, token] = mockCookieSet.mock.calls[0];
    expect(token.split(".")).toHaveLength(3);
  });

  test("JWT payload contains userId and email", async () => {
    await createSession("user42", "hello@example.com");

    const [, token] = mockCookieSet.mock.calls[0];
    const payload = JSON.parse(
      Buffer.from(token.split(".")[1], "base64url").toString()
    );

    expect(payload.userId).toBe("user42");
    expect(payload.email).toBe("hello@example.com");
  });

  test("cookie expires ~7 days from now", async () => {
    const before = Date.now();
    await createSession("user123", "test@example.com");
    const after = Date.now();

    const [, , options] = mockCookieSet.mock.calls[0];
    const sevenDays = 7 * 24 * 60 * 60 * 1000;

    expect(options.expires.getTime()).toBeGreaterThanOrEqual(before + sevenDays - 1000);
    expect(options.expires.getTime()).toBeLessThanOrEqual(after + sevenDays + 1000);
  });

  test("cookie is httpOnly with path /", async () => {
    await createSession("user123", "test@example.com");

    const [, , options] = mockCookieSet.mock.calls[0];
    expect(options.httpOnly).toBe(true);
    expect(options.path).toBe("/");
  });

  test("cookie sameSite is lax", async () => {
    await createSession("user123", "test@example.com");

    const [, , options] = mockCookieSet.mock.calls[0];
    expect(options.sameSite).toBe("lax");
  });
});
