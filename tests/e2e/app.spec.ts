import { expect, test } from "@playwright/test";

test("public pages are readable without editor access", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /Merawat Akar/ })).toBeVisible();

  for (const [path, heading] of [
    ["/silsilah", "Silsilah keluarga"],
    ["/anggota", "Semua anggota"],
    ["/galeri", "Potongan waktu yang ingin kita simpan."],
    ["/tentang", "Satu keluarga. Banyak jalan pulang."],
  ] as const) {
    await page.goto(path);
    await expect(page).toHaveURL(new RegExp(`${path}$`));
    await expect(page.getByRole("heading", { name: heading }).first()).toBeVisible();
  }
});

test("public family tree is view-only", async ({ page }) => {
  await page.goto("/silsilah");
  await expect(page.getByRole("heading", { name: "Silsilah keluarga" })).toBeVisible();
  await expect(page.getByText("Peta publik", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Atur posisi" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Keluar edit" })).toHaveCount(0);
  await expect(page.getByText("Akses edit aktif", { exact: true })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Login dashboard" })).toBeVisible();
});

test("auth rejects an incorrect password and opens the dashboard with the configured password", async ({ page }) => {
  await page.goto("/auth?next=/dashboard");
  await page.getByLabel("Password keluarga").fill("wrong-password");
  await page.getByRole("button", { name: /Buka akses edit/ }).click();
  await expect(page.getByText("Password editor salah.", { exact: true })).toBeVisible();

  await page.getByLabel("Password keluarga").fill("local-editor");
  await page.getByRole("button", { name: /Buka akses edit/ }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
  await expect(page.getByRole("heading", { name: "Ruang kendali keluarga." })).toBeVisible();
  await expect(page.getByRole("button", { name: "Silsilah keluarga", exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: /Kembali ke halaman utama/ })).toBeVisible();
});

test("editor-only routes redirect while public routes stay open", async ({ page }) => {
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/auth\?next=%2Fdashboard/);
  await page.goto("/riwayat");
  await expect(page).toHaveURL(/\/auth\?next=%2Friwayat/);
  await page.goto("/anggota");
  await expect(page).toHaveURL(/\/anggota/);
});

test("dashboard exposes the editor modules and their modal workflows", async ({ page }) => {
  await page.goto("/auth?next=/dashboard");
  await page.getByLabel("Password keluarga").fill("local-editor");
  await page.getByRole("button", { name: /Buka akses edit/ }).click();
  await expect(page).toHaveURL(/\/dashboard$/);

  await page.getByRole("button", { name: "Hero landing page", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Atur hero landing page" })).toBeVisible();
  await page.getByRole("button", { name: "Edit keterangan" }).first().click();
  await expect(page.getByRole("dialog", { name: "Edit keterangan hero" })).toBeVisible();
  await page.getByRole("button", { name: "Tutup modal" }).click();

  await page.getByRole("button", { name: "Gallery foto", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Kelola gallery foto" })).toBeVisible();
  await page.getByRole("button", { name: "Edit keterangan" }).first().click();
  await expect(page.getByRole("dialog", { name: "Edit keterangan foto" })).toBeVisible();
  await page.getByRole("button", { name: "Tutup modal" }).click();
  await page.getByRole("button", { name: "Tambah foto", exact: true }).click();
  await expect(page.getByRole("dialog", { name: "Tambah foto gallery" })).toBeVisible();
  await page.getByRole("button", { name: "Tutup modal" }).click();

  await page.getByRole("button", { name: "Silsilah keluarga", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Silsilah keluarga" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Atur posisi" })).toBeVisible();
  await expect(page.getByText("Akses edit aktif", { exact: true })).toBeVisible();

  await page.getByRole("button", { name: "Riwayat perubahan", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Riwayat perubahan" })).toBeVisible();
});
