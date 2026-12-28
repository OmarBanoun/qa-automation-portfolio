import { Page, Locator } from "@playwright/test";

export class CheckoutPage {
    readonly page: Page;
    readonly firstnameInput: Locator;
    readonly lastnameInput: Locator;
    readonly postalcodeInput: Locator;
    readonly continueButton: Locator;
    readonly errorMessage: Locator;

    constructor(page: Page){
        this.page = page;
        this.firstnameInput = page.getByPlaceholder('First Name');
        this.lastnameInput = page.getByPlaceholder('Last Name');
        this.postalcodeInput = page.getByPlaceholder('Zip/Postal Code');
        this.continueButton = page.getByRole('button', { name: 'Continue' });
        this.errorMessage = page.locator('[data-test="error"]');
    }

    async fillInformation(firstName: string, lastName: string, postalCode: string): Promise<void> {
        await this.firstnameInput.fill(firstName);
        await this.lastnameInput.fill(lastName);
        await this.postalcodeInput.fill(postalCode);
        await this.continueButton.click();
    }
}
