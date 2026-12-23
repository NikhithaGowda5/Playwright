import { expect, Locator, Page } from '@playwright/test';
import { Actions } from '@utils/Actions';

export class ShoppingCartPage {
    private readonly page: Page;
    private readonly actions: Actions;
    private readonly allProductName: Locator;
    private readonly price: Locator;
    private readonly cartItemRows: Locator;
    private readonly removeCheckboxes: Locator;
    private readonly updateCartBtn: Locator;
    private readonly emptyCartMsg: Locator;
    private readonly cartQty: Locator;
    private readonly cartNavLink: Locator;

    constructor(page: Page) {
        this.page = page;
        this.actions = new Actions(page);
        this.allProductName = page.locator('.product-name');
        this.price = page.locator("(//span[contains(text(),'Total:')])[3]/../..//strong");
        this.cartItemRows = page.locator('.cart-item-row');
        this.removeCheckboxes = page.locator("input[name='removefromcart']");
        this.updateCartBtn = page.locator("input[name='updatecart']");
        this.emptyCartMsg = page.locator('.order-summary-content');
        this.cartQty = page.locator('.header-links .cart-qty');
        this.cartNavLink = page.locator('.header-links .ico-cart');
    }

    async getAllProductNames() {
        return await this.actions.getAllTexts(this.allProductName);
    }

    async getprice() {
        return await this.actions.getText(this.price);
    }

    async verifyAllProductNames(expectedProductName: string) {
        await this.actions.verifyProductInList(this.allProductName, expectedProductName);
    }

    async verifyProductInCart(productName: string) {
        await this.actions.elementVisible(this.allProductName.filter({ hasText: productName }).first());
        await this.actions.verifyProductInList(this.allProductName, productName);
    }

    async removeProduct(productName: string) {
        const row = this.cartItemRows.filter({ has: this.page.locator('.product-name', { hasText: productName }) }).first();
        await this.actions.selectCheckbox(row.locator("input[name='removefromcart']"));
        await this.actions.clickOnElement(this.updateCartBtn);
    }

    async getProductQuantity(productName: string): Promise<number> {
        const row = this.cartItemRows.filter({ has: this.page.locator('.product-name', { hasText: productName }) }).first();
        const qtyInput = row.locator('.qty-input');
        await this.actions.elementVisible(qtyInput);
        return parseInt(await this.actions.getInputValue(qtyInput), 10);
    }

    async increaseProductQuantity(productName: string, incrementBy: number = 1): Promise<number> {
        const row = this.cartItemRows.filter({ has: this.page.locator('.product-name', { hasText: productName }) }).first();
        const qtyInput = row.locator('.qty-input');
        const updatedQty = (await this.getProductQuantity(productName)) + incrementBy;
        await this.actions.enterText(qtyInput, String(updatedQty));
        await this.actions.clickOnElement(this.updateCartBtn);
        return updatedQty;
    }

    async verifyProductQuantity(productName: string, expectedQty: number) {
        const row = this.cartItemRows.filter({ has: this.page.locator('.product-name', { hasText: productName }) }).first();
        const qtyInput = row.locator('.qty-input');
        await expect(qtyInput).toHaveValue(String(expectedQty));
    }

    async navigateToCart() {
        await this.actions.clickOnElement(this.cartNavLink);
    }

    async clearCartIfNotEmpty() {
        if ((await this.actions.getText(this.cartQty)) !== '(0)') {
            await this.navigateToCart();
            const count = await this.actions.getElementCount(this.removeCheckboxes);
            for (let i = 0; i < count; i++) {
                await this.actions.selectCheckbox(this.removeCheckboxes.nth(i));
            }
            if (count > 0) {
                await this.actions.clickOnElement(this.updateCartBtn);
            }
        }
    }

    async verifyCartIsEmpty() {
        await this.actions.verifyURL(/.*\/cart/);
        await this.actions.verifyText(this.emptyCartMsg, 'Your Shopping Cart is empty!');
        expect(await this.actions.getElementCount(this.cartItemRows)).toBe(0);
        await this.actions.verifyText(this.cartQty, '(0)');
    }
}
