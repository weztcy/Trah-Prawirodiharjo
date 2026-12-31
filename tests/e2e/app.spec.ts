import { expect, test } from "@playwright/test";

test("public home and family tree are readable without login", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /Merawat Akar/ })).toBeVisible();
  await page.goto("/silsilah");
  await expect(page).toHaveURL(/\/silsilah/);
  await expect(page.getByRole("heading", { name: "Silsilah keluarga" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Masuk untuk edit" })).toBeVisible();
  await expect(page.getByText("Mode demo lokal", { exact: true })).toHaveCount(0);
});

test("auth page asks for the editor password", async ({ page }) => {
  await page.goto("/auth");
  await expect(page.getByLabel("Password keluarga")).toBeVisible();
  await expect(page.getByText("Email keluarga", { exact: true })).toHaveCount(0);
});

test("editor-only routes redirect while the public tree stays open", async ({ page }) => {
  await page.goto("/silsilah");
  await expect(page).toHaveURL(/\/silsilah/);
  await page.goto("/anggota");
  await expect(page).toHaveURL(/\/auth/);
});
