import { test, expect } from '@playwright/test';
import { login, standardUser, lockedOutUser } from './helpers/auth';

test('connexion valide', async ({ page }) => {
  await page.goto('https://www.saucedemo.com/');
  await page.getByPlaceholder('Username').fill('standard_user');
  await page.getByPlaceholder('Password').fill('secret_sauce');
  await page.getByRole('button', { name: 'Login' }).click();
  await expect(page).toHaveURL(/inventory/);
});

test('connexion avec un identifiant invalide', async ({ page }) => {
  await page.goto('https://www.saucedemo.com/');
  await page.getByPlaceholder('Username').fill('toto');
  await page.getByPlaceholder('Password').fill('secret_sauce');
  await page.getByRole('button', { name: 'Login' }).click();
  await expect(page.locator('[data-test="error"]')).toContainText('do not match any user');
  await expect(page).not.toHaveURL(/inventory/);
});

test('utilisateur bloqué ne peut pas se connecter', async ({ page }) => {
  await login(page, lockedOutUser);
  await expect(page.locator('[data-test="error"]')).toContainText('locked out');
  await expect(page).not.toHaveURL(/inventory/);
});

test.describe('utilisateur connecté', () => {
  test.beforeEach(async ({ page }) => {
    await login(page, standardUser);
  });

  test('ajout d un produit au panier', async ({ page }) => {
    await page.locator('[data-test="add-to-cart-sauce-labs-onesie"]').click();
    await expect(page.locator('.shopping_cart_badge')).toHaveText('1');
  });

  test('suppression d un produit du panier', async ({ page }) => {
    await page.locator('[data-test="add-to-cart-sauce-labs-onesie"]').click();
    await page.locator('[data-test="remove-sauce-labs-onesie"]').click();
    await expect(page.locator('.shopping_cart_badge')).toHaveCount(0);
  });

  test('tri des produits de Z à A', async ({ page }) => {
    await page.locator('[data-test="product-sort-container"]').selectOption('za');
    await expect(page.locator('.inventory_item_name').first()).toHaveText('Test.allTheThings() T-Shirt (Red)');
  });

  test('complete order process', async ({ page}) => {
    await page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();
    await page.locator('[data-test="shopping-cart-link"]').click();
    await expect(page.locator('.cart_item .inventory_item_name')).toHaveText('Sauce Labs Backpack');
    await page.locator('[data-test="checkout"]').click();
    await page.getByPlaceholder('First Name').fill('Toto');
    await page.getByPlaceholder('Last Name').fill('Tata');
    await page.getByPlaceholder('Zip/Postal Code').fill('75001');
    await page.locator('[data-test="continue"]').click();
    await page.locator('[data-test="finish"]').click();
    await expect(page.locator('.complete-header')).toContainText('Thank you for your order!');
  });
});