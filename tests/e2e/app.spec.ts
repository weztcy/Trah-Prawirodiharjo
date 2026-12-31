import { expect, test } from "@playwright/test";

test("home and family tree routes render", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /Merawat Akar/ })).toBeVisible();
  await page.getByRole("link", { name: "Jelajahi Silsilah Keluarga" }).click();
  await expect(page).toHaveURL(/\/silsilah/);
  await expect(page.getByRole("heading", { name: "Silsilah keluarga" })).toBeVisible();
  await expect(page.getByText("Mode demo lokal", { exact: true }).last()).toBeVisible();
  await expect(page.getByLabel("Cari anggota keluarga")).toBeVisible();
});

test("selecting a card opens member detail", async ({ page }) => {
  await page.goto("/silsilah");
  await page.getByLabel("Cari anggota keluarga").fill("Raden Mas");
  await page.locator(".search-result-strip button").first().click();
  await expect(page.getByRole("complementary", { name: "Detail anggota" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Tambah pasangan" })).toBeVisible();
});

test("search result focuses a member", async ({ page }) => {
  await page.goto("/silsilah");
  const search = page.getByLabel("Cari anggota keluarga");
  await search.fill("Raden Mas");
  await expect(page.locator(".search-result-strip")).toContainText("Raden Mas Prawirodiharjo");
  await page.locator(".search-result-strip button").first().click();
  await expect(page.getByRole("complementary", { name: "Detail anggota" })).toContainText("Raden Mas Prawirodiharjo");
});

test("relationship correction dialog can submit a new parent unit", async ({ page }) => {
  await page.goto("/silsilah");
  await page.getByLabel("Cari anggota keluarga").fill("Teguh Adiningrat");
  await page.locator(".search-result-strip button").first().click();
  await page.getByRole("button", { name: "Perbaiki hubungan orang tua" }).click();
  await expect(page.getByRole("dialog", { name: "Perbaiki hubungan orang tua" })).toBeVisible();
  await page.locator("#targetUnit").selectOption({ index: 1 });
  await page.getByRole("dialog", { name: "Perbaiki hubungan orang tua" }).getByRole("button", { name: "Simpan" }).click();
  await expect(page.getByRole("dialog", { name: "Perbaiki hubungan orang tua" })).toHaveCount(0);
});

