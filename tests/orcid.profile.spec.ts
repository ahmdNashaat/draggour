import { expect, test } from "@playwright/test";

for (const locale of ["en", "ar"] as const) {
  test(`Biography includes the doctor's ORCID profile (${locale})`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`/${locale}/biography`);

    const link = page.locator('main a[href="https://orcid.org/0000-0001-5786-7279"]');
    await expect(link).toHaveCount(1);
    await expect(link).toHaveAttribute("target", "_blank");
    await expect(link).toHaveAttribute("rel", /noopener noreferrer/);
    await expect(link.locator("img")).toHaveAttribute("src", "/contact/icons/orcid.svg");
    await expect(link.getByText(/ORCID iD/)).toBeAttached();

    await page.goto(`/${locale}/contact`);
    const contactLink = page.locator('section[aria-labelledby="contact-links"] a[href="https://orcid.org/0000-0001-5786-7279"]');
    await expect(contactLink).toHaveCount(1);
    await expect(contactLink).toHaveAttribute("target", "_blank");
    await expect(contactLink.locator(".professional-link__brand img")).toHaveAttribute(
      "src",
      "/contact/icons/orcid.svg",
    );
  });
}
