import { test, expect } from '@playwright/test';
import { LoginPage } from '../../src/pages/LoginPage';
import { InventoryPage } from '../../src/pages/InventoryPage';

const loginAsStandard = async (page: import('@playwright/test').Page): Promise<void> => {
  const login = new LoginPage(page);
  await login.goto();
  await login.login('standard_user', 'secret_sauce');
  await expect(page).toHaveURL(/inventory.html/);
};

test('login works - corrected', async ({ page }) => {
  await loginAsStandard(page);
  await expect(page.locator('.title')).toHaveText('Products');
});

test('add item to cart - corrected and isolated', async ({ page }) => {
  await loginAsStandard(page);
  const inventory = new InventoryPage(page);
  await inventory.addItem('Sauce Labs Backpack');
  await expect(inventory.cartBadge).toHaveText('1');
});

test('cart has two items - corrected assertion', async ({ page }) => {
  await page.goto('/');
  const login = new LoginPage(page);
  await login.login('standard_user', 'secret_sauce');
  const inventory = new InventoryPage(page);
  await inventory.addItem('Sauce Labs Backpack');
  await inventory.addItem('Sauce Labs Bike Light');
  await inventory.openCart();
  await expect(page.locator('.cart_item')).toHaveCount(2);
});

test('sort by price low to high - corrected assertion', async ({ page }) => {
  await loginAsStandard(page);
  const inventory = new InventoryPage(page);
  await inventory.sort('lohi');
  const prices = await inventory.getPrices();
  expect(prices.length).toBeGreaterThan(1);
  expect(prices).toEqual([...prices].sort((a, b) => a - b));
});
