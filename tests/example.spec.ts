import { test, expect } from '@playwright/test';
import { standardUser, lockedOutUser } from './helpers/auth';
import { LoginPage } from './pages/LoginPage';
import { InventoryPage } from './pages/InventoryPage';
import { CheckoutPage } from './pages/CheckoutPage';

test('connexion valide', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.goto();
  await loginPage.login(standardUser);
  await expect(page).toHaveURL(/inventory/);
});

test('connexion avec un identifiant invalide', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.goto();
  await loginPage.login({ username: 'toto', password: 'secret_sauce' });
  await expect(loginPage.errorMessage).toContainText('do not match any user');
  await expect(page).not.toHaveURL(/inventory/);
});

test('utilisateur bloqué ne peut pas se connecter', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.goto();
  await loginPage.login(lockedOutUser);
  await expect(loginPage.errorMessage).toContainText('locked out');
  await expect(page).not.toHaveURL(/inventory/);
});

test.describe('utilisateur connecté', () => {
  test.beforeEach(async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(standardUser);
  });
  
  test('ajout d un produit au panier', async ({ page }) => {
    const inventoryPage = new InventoryPage(page);
    await inventoryPage.addToCart('sauce-labs-onesie');
    await expect(inventoryPage.cartBadge).toHaveText('1');
  });

  test('suppression d un produit du panier', async ({ page }) => {
    await page.locator('[data-test="add-to-cart-sauce-labs-onesie"]').click();
    await page.locator('[data-test="remove-sauce-labs-onesie"]').click();
    await expect(page.locator('.shopping_cart_badge')).toHaveCount(0);
  });

  test('tri des produits de Z à A', async ({ page }) => {
    const inventoryPage = new InventoryPage(page);
    await inventoryPage.sortBy('za');
    await expect(inventoryPage.itemNames.first()).toHaveText('Test.allTheThings() T-Shirt (Red)');
  });

  test('complete order process', async ({ page }) => {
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

  test.describe('validation du formulaire de commande', () => {
    test.beforeEach(async ({ page }) => {
      // le login est fait par le beforeEach du dessus
      // 2. ajouter le sac à dos au panier
      const inventoryPage = new InventoryPage(page);
      await inventoryPage.addToCart('sauce-labs-backpack');
      // 3. aller au panier : page.locator('.shopping_cart_link').click()
      await page.locator('[data-test="shopping-cart-link"]').click();
      // 4. cliquer sur Checkout : page.getByRole('button', { name: 'Checkout' }).click()
      await page.getByRole('button', { name: 'Checkout' }).click();
    });
  
    test('prénom vide', async ({ page }) => {
      const checkoutPage = new CheckoutPage(page);
      await checkoutPage.fillInformation('', 'Dupont', '75001');
      await expect(checkoutPage.errorMessage).toContainText('First Name is required');
    });
    test('nom vide', async ({ page }) => {
      const checkoutPage = new CheckoutPage(page);
      await checkoutPage.fillInformation('Jean', '', '75001');
      await expect(checkoutPage.errorMessage).toContainText('Last Name is required');
    });
    test('code postal vide', async ({ page }) => {
      const checkoutPage = new CheckoutPage(page);
      await checkoutPage.fillInformation('Jean', 'Dupont', '');
      await expect(checkoutPage.errorMessage).toContainText('Postal Code is required');
    });
    test('3 champs vide', async ({ page }) => {
      const checkoutPage = new CheckoutPage(page);
      await checkoutPage.fillInformation('', '', '');
      await expect(checkoutPage.errorMessage).toContainText('First Name is required');
    });
  });

});