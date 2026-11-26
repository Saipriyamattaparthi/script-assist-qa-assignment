import { test, expect } from '@playwright/test';
import { LoginPage } from '../../src/pages/LoginPage';
import { InventoryPage } from '../../src/pages/InventoryPage';
import { CartPage } from '../../src/pages/CartPage';
import { CheckoutPage } from '../../src/pages/CheckoutPage';

const user = 'standard_user';
const password = 'secret_sauce';

test('successful login @smoke', async ({ page }) => {
  const login = new LoginPage(page);
  await login.goto();
  await login.login(user, password);
  await expect(page).toHaveURL(/inventory.html/);
  await new InventoryPage(page).expectLoaded();
});

test('unsuccessful login for locked user @regression', async ({ page }) => {
  const login = new LoginPage(page);
  await login.goto();
  await login.login('locked_out_user', password);
  await login.expectLoginError('locked out');
});

test('sort products by price low to high @regression', async ({ page }) => {
  const login = new LoginPage(page); await login.goto(); await login.login(user, password);
  const inventory = new InventoryPage(page); await inventory.expectLoaded(); await inventory.sort('lohi');
  const prices = await inventory.getPrices();
  expect(prices.length).toBeGreaterThan(1);
  expect(prices).toEqual([...prices].sort((a, b) => a - b));
});

test('add and remove products and verify cart contents @smoke', async ({ page }) => {
  const login = new LoginPage(page); await login.goto(); await login.login(user, password);
  const inventory = new InventoryPage(page); await inventory.addItem('Sauce Labs Backpack');
  await expect(inventory.cartBadge).toHaveText('1');
  await inventory.openCart();
  const cart = new CartPage(page); await cart.expectItems(['Sauce Labs Backpack']);
  await cart.removeItem('Sauce Labs Backpack');
  await expect(cart.cartItems).toHaveCount(0);
});

test('cart retains contents after reload @regression', async ({ page }) => {
  const login = new LoginPage(page); await login.goto(); await login.login(user, password);
  const inventory = new InventoryPage(page); await inventory.addItem('Sauce Labs Bike Light');
  await page.reload();
  await expect(inventory.cartBadge).toHaveText('1');
  await inventory.openCart();
  await new CartPage(page).expectItems(['Sauce Labs Bike Light']);
});

test('checkout validates required customer information @regression', async ({ page }) => {
  const login = new LoginPage(page); await login.goto(); await login.login(user, password);
  const inventory = new InventoryPage(page); await inventory.addItem('Sauce Labs Backpack'); await inventory.openCart();
  const cart = new CartPage(page); await cart.checkout();
  const checkout = new CheckoutPage(page); await checkout.continue(); await checkout.expectError('First Name is required');
  await checkout.fillCustomer('Sai', 'Priya', '500001'); await checkout.continue(); await checkout.expectTotals();
});

test('complete checkout verifies totals and confirmation @smoke', async ({ page }) => {
  const login = new LoginPage(page); await login.goto(); await login.login(user, password);
  const inventory = new InventoryPage(page); await inventory.addItem('Sauce Labs Backpack'); await inventory.addItem('Sauce Labs Bike Light'); await inventory.openCart();
  const cart = new CartPage(page); await cart.expectItems(['Sauce Labs Backpack', 'Sauce Labs Bike Light']); await cart.checkout();
  const checkout = new CheckoutPage(page); await checkout.fillCustomer('Sai', 'Priya', '500001'); await checkout.continue(); await checkout.expectTotals(); await checkout.finish();
  await expect(page.getByText('Thank you for your order!')).toBeVisible();
});
