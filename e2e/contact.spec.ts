import { expect, test, type Page } from "@playwright/test";
import { locales } from "@/i18n/config";
import { getContact } from "./support/content";

// What a visitor types. Test input, not UI copy, so it is written here.
const valid = {
  name: "Ada Lovelace",
  email: "ada@example.com",
  message: "Hola, me gustaría hablar sobre un proyecto.",
};

// Answers POST /api/contact inside the browser, so no request reaches the
// real route and no email is sent. Returns the bodies the page sent.
async function mockContact(
  page: Page,
  response: { status: number; json: unknown },
) {
  const calls: unknown[] = [];
  await page.route("**/api/contact", async (route, request) => {
    calls.push(request.postDataJSON());
    await route.fulfill(response);
  });
  return calls;
}

async function fillForm(page: Page, values: typeof valid) {
  await page.locator("#name").fill(values.name);
  await page.locator("#email").fill(values.email);
  await page.locator("#message").fill(values.message);
}

test("a valid submission sends the typed values and shows success", async ({
  page,
}) => {
  const contact = getContact("es");
  const calls = await mockContact(page, { status: 200, json: { ok: true } });
  await page.goto("/es");

  await fillForm(page, valid);
  await page.getByRole("button", { name: contact.submit }).click();

  await expect(
    page.getByRole("status").filter({ hasText: contact.success }),
  ).toBeVisible();
  expect(calls).toHaveLength(1);
  expect(calls[0]).toMatchObject(valid);
});

for (const locale of locales) {
  test(`a server error shows the default error in /${locale}`, async ({
    page,
  }) => {
    const contact = getContact(locale);
    await mockContact(page, {
      status: 502,
      json: { ok: false, error: "send_failed" },
    });
    await page.goto(`/${locale}`);

    await fillForm(page, valid);
    await page.getByRole("button", { name: contact.submit }).click();

    // Next's route announcer is also an alert, so match by the text.
    await expect(
      page.getByRole("alert").filter({ hasText: contact.defaultError }),
    ).toBeVisible();
  });
}

test("an empty form marks all three fields and sends nothing", async ({
  page,
}) => {
  const { submit, validation } = getContact("es");
  const calls = await mockContact(page, { status: 200, json: { ok: true } });
  await page.goto("/es");

  await page.getByRole("button", { name: submit }).click();

  for (const id of ["name", "email", "message"]) {
    await expect(page.locator(`#${id}`)).toHaveAttribute(
      "aria-invalid",
      "true",
    );
  }
  await expect(page.locator("#name-error")).toHaveText(validation.nameMin);
  await expect(page.locator("#email-error")).toHaveText(
    validation.emailInvalid,
  );
  await expect(page.locator("#message-error")).toHaveText(
    validation.messageMin,
  );
  expect(calls).toHaveLength(0);
});

test("an invalid email marks only the email field and sends nothing", async ({
  page,
}) => {
  const { submit, validation } = getContact("es");
  const calls = await mockContact(page, { status: 200, json: { ok: true } });
  await page.goto("/es");

  await fillForm(page, { ...valid, email: "not-an-email" });
  await page.getByRole("button", { name: submit }).click();

  await expect(page.locator("#email")).toHaveAttribute("aria-invalid", "true");
  await expect(page.locator("#email-error")).toHaveText(
    validation.emailInvalid,
  );
  await expect(page.locator("#name")).toHaveAttribute("aria-invalid", "false");
  await expect(page.locator("#message")).toHaveAttribute(
    "aria-invalid",
    "false",
  );
  expect(calls).toHaveLength(0);
});
