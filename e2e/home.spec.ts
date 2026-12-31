import { expect, test } from "@playwright/test";

test("mantém o tema claro quando o sistema prefere tema escuro", async ({
  page,
}, testInfo) => {
  await page.emulateMedia({ colorScheme: "dark" });
  const response = await page.goto("/");

  expect(response?.status()).toBe(200);
  await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
  await expect(page.getByRole("main")).toBeVisible();
  await expect(
    page.getByRole("heading", {
      level: 1,
      name: "Organize o dinheiro com privacidade individual.",
    }),
  ).toBeVisible();
  await expect(page.locator("body")).toHaveCSS(
    "background-color",
    "rgb(255, 255, 255)",
  );
  await testInfo.attach("pagina-institucional", {
    body: await page.screenshot({ fullPage: true }),
    contentType: "image/png",
  });
});

test("permite ler o conteúdo com texto ampliado a 200% sem rolagem horizontal", async ({
  page,
}) => {
  await page.goto("/");
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "200%";
  });

  const fitsViewport = await page.evaluate(
    () =>
      document.documentElement.scrollWidth <=
      document.documentElement.clientWidth,
  );
  expect(fitsViewport).toBe(true);
});

test("preserva a leitura em larguras estreita, intermediária e ampla", async ({
  page,
}) => {
  await page.goto("/");
  for (const width of [320, 768, 1440]) {
    await test.step(`${width}px`, async () => {
      await page.setViewportSize({ width, height: 900 });
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      expect(
        await page.evaluate(
          () =>
            document.documentElement.scrollWidth <=
            document.documentElement.clientWidth,
        ),
      ).toBe(true);
    });
  }
});
