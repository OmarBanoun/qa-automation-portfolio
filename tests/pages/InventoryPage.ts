import { Page, Locator } from "@playwright/test";

export class InventoryPage {
    readonly page : Page;
    readonly sortDropdown : Locator;
    readonly itemNames : Locator;
    readonly cartBadge : Locator;

    constructor(page: Page){
        this.page = page;
        this.sortDropdown = page.locator('[data-test="product-sort-container"]');
        this.itemNames = page.locator('.inventory_item_name');
        this.cartBadge = page.locator('.shopping_cart_badge');
    }

    async sortBy(option:string): Promise<void> {
        await this.sortDropdown.selectOption(option);
    }

    async addToCart(productId:string): Promise<void>{
        await this.page.locator(`[data-test="add-to-cart-${productId}"]`).click();
    }
}

