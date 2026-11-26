import { expect, type Locator, type Page } from '@playwright/test';

export class InventoryPage {
  readonly title: Locator;
  readonly items: Locator;
  readonly sortSelect: Locator;
  readonly cartLink: Locator;
  readonly cartBadge: Locator;

  constructor(private readonly page: Page) {
    this.title = page.getByText('Products', { exact: true });
    this.items = page.locator('.inventory_item');
    this.sortSelect = page.locator('[data-test="product-sort-container"]');
    this.cartLink = page.locator('.shopping_cart_link');
    this.cartBadge = page.locator('.shopping_cart_badge');
  }

  async expectLoaded(): Promise<void> { await expect(this.title).toBeVisible(); }

  async addItem(name: string): Promise<void> {
    const item = this.items.filter({ has: this.page.getByText(name, { exact: true }) });
    await item.getByRole('button', { name: 'Add to cart' }).click();
  }

  async removeItem(name: string): Promise<void> {
    const item = this.items.filter({ has: this.page.getByText(name, { exact: true }) });
    await item.getByRole('button', { name: 'Remove' }).click();
  }

  async sort(value: 'az' | 'za' | 'lohi' | 'hilo'): Promise<void> {
    await this.sortSelect.selectOption(value);
  }

  async getProductNames(): Promise<string[]> {
    return this.items.locator('.inventory_item_name').allTextContents();
  }

  async getPrices(): Promise<number[]> {
    const texts = await this.items.locator('.inventory_item_price').allTextContents();
    return texts.map((value) => Number(value.replace('$', '')));
  }

  async openCart(): Promise<void> { await this.cartLink.click(); }
}
