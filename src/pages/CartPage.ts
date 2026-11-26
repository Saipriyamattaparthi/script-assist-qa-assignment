import { expect, type Locator, type Page } from '@playwright/test';

export class CartPage {
  readonly cartItems: Locator;
  readonly checkoutButton: Locator;
  constructor(private readonly page: Page) {
    this.cartItems = page.locator('.cart_item');
    this.checkoutButton = page.getByRole('button', { name: 'Checkout' });
  }
  async expectItems(names: string[]): Promise<void> {
    await expect(this.cartItems).toHaveCount(names.length);
    for (const name of names) await expect(this.cartItems.filter({ hasText: name })).toHaveCount(1);
  }
  async removeItem(name: string): Promise<void> {
    await this.cartItems.filter({ hasText: name }).getByRole('button', { name: 'Remove' }).click();
  }
  async checkout(): Promise<void> { await this.checkoutButton.click(); }
}
