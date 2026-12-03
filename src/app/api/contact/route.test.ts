import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// Fake Resend at the network boundary. `vi.hoisted` makes `send` exist before
// `vi.mock` runs (both are moved above the imports), so each test can drive it.
const { send } = vi.hoisted(() => ({ send: vi.fn() }));

vi.mock("resend", () => ({
  Resend: class {
    emails = { send };
  },
}));

import { POST } from "./route";

const validFields = {
  name: "Ana López",
  email: "ana@example.com",
  message: "Hola, me gustaría hablar sobre un proyecto.",
};

function postContact(body: string) {
  return POST(
    new Request("http://localhost:3000/api/contact", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body,
    }),
  );
}

beforeEach(() => {
  send.mockReset();
  vi.spyOn(console, "log").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.stubEnv("NODE_ENV", "production");
  vi.stubEnv("RESEND_API_KEY", "re_test_key");
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

describe("POST /api/contact: request errors", () => {
  // covers: AC-8
  it("answers 400 invalid_body when the body is not JSON", async () => {
    const res = await postContact("not json");

    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ ok: false, error: "invalid_body" });
  });

  // covers: AC-8
  it("answers 422 validation with field issues when the fields are invalid", async () => {
    const res = await postContact(
      JSON.stringify({ name: "A", email: "nope", message: "short" }),
    );
    const body = await res.json();

    expect(res.status).toBe(422);
    expect(body).toMatchObject({ ok: false, error: "validation" });
    expect(body.issues).toEqual(
      expect.objectContaining({
        name: expect.any(Array),
        email: expect.any(Array),
        message: expect.any(Array),
      }),
    );
    expect(send).not.toHaveBeenCalled();
  });
});

describe("POST /api/contact: honeypot", () => {
  it("answers 200 ok and sends nothing when the company field is filled", async () => {
    const res = await postContact(
      JSON.stringify({ ...validFields, company: "Bot Inc" }),
    );

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(send).not.toHaveBeenCalled();
  });
});

describe("POST /api/contact: missing RESEND_API_KEY", () => {
  // covers: AC-8
  it("answers 503 not_configured in production", async () => {
    vi.stubEnv("RESEND_API_KEY", undefined);

    const res = await postContact(JSON.stringify(validFields));

    expect(res.status).toBe(503);
    expect(await res.json()).toEqual({ ok: false, error: "not_configured" });
  });

  it("answers a mock success in development without calling Resend", async () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("RESEND_API_KEY", undefined);

    const res = await postContact(JSON.stringify(validFields));

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true, mock: true });
    expect(send).not.toHaveBeenCalled();
  });
});

describe("POST /api/contact: delivery through Resend", () => {
  it("answers 200 ok when Resend accepts the email", async () => {
    send.mockResolvedValue({ data: { id: "email_1" }, error: null });

    const res = await postContact(JSON.stringify(validFields));

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(send).toHaveBeenCalledOnce();
  });

  // covers: AC-8 (only the code reaches the client, never Resend's details)
  it("answers 502 send_failed with only the code when Resend returns an error", async () => {
    send.mockResolvedValue({
      data: null,
      error: { name: "validation_error", message: "Invalid `from` field" },
    });

    const res = await postContact(JSON.stringify(validFields));

    expect(res.status).toBe(502);
    expect(await res.json()).toEqual({ ok: false, error: "send_failed" });
  });

  // covers: AC-8
  it("answers 500 unexpected with only the code when Resend throws", async () => {
    send.mockRejectedValue(new Error("socket hang up"));

    const res = await postContact(JSON.stringify(validFields));

    expect(res.status).toBe(500);
    expect(await res.json()).toEqual({ ok: false, error: "unexpected" });
  });
});
