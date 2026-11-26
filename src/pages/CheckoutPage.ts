import { expect, type Page } from '@playwright/test';

export class CheckoutPage {
  constructor(private readonly page: Page) {}
  async fillCustomer(first: string, last: string, postal: string): Promise<void> {
    await this.page.locator('[data-test="firstName"]').fill(first);
    await this.page.locator('[data-test="lastName"]').fill(last);
    await this.page.locator('[data-test="postalCode"]').fill(postal);
  }
  async continue(): Promise<void> { await this.page.getByRole('button', { name: 'Continue' }).click(); }
  async finish(): Promise<void> { await this.page.getByRole('button', { name: 'Finish' }).click(); }
  async expectError(text: string): Promise<void> { await expect(this.page.locator('[data-test="error"]')).toContainText(text); }
  async expectTotals(): Promise<void> {
    const itemTotal = Number((await this.page.locator('.summary_subtotal_label').innerText()).match(/[0-9]+\.[0-9]{2}/)?.[0]);
    const tax = Number((await this.page.locator('.summary_tax_label').innerText()).match(/[0-9]+\.[0-9]{2}/)?.[0]);
    const total = Number((await this.page.locator('.summary_total_label').innerText()).match(/[0-9]+\.[0-9]{2}/)?.[0]);
    expect(itemTotal, 'Item total should be a valid number').toBeGreaterThan(0);
    expect(tax, 'Tax should be a valid number').toBeGreaterThanOrEqual(0);
    expect(total).toBeCloseTo(itemTotal + tax, 2);
  }
}
