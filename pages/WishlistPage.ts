import { expect, Locator, Page } from '@playwright/test';
import { Actions } from '@utils/Actions';

export class WishlistPage {
    private readonly page: Page;
    private readonly actions: Actions;
    private readonly addToWishlistBtn: Locator;
    private readonly successMsg: Locator;
    private readonly wishlistNavLink: Locator;
    private readonly wishlistPageTitle: Locator;
    private readonly allProductNames: Locator;
    private readonly wishlistRows: Locator;
    private readonly addToCartFromWishlistBtn: Locator;

    constructor(page: Page) {
        this.page = page;
        this.actions = new Actions(page);
        this.addToWishlistBtn = page.locator("//input[@value='Add to wishlist']").first();
        this.successMsg = page.locator('.content');
        this.wishlistNavLink = page.locator('.header-links .ico-wishlist');
        this.wishlistPageTitle = page.locator('.wishlist-page .page-title h1');
        this.allProductNames = page.locator('.wishlist-content td.product a');
        this.wishlistRows = page.locator('.wishlist-content .cart-item-row');
        this.addToCartFromWishlistBtn = page.locator("input[name='addtocartbutton']");
    }

    async addToWishlist() {
        await this.actions.elementVisible(this.addToWishlistBtn);
        await this.actions.clickOnElement(this.addToWishlistBtn);
    }

    async getSuccessMsg(): Promise<string> {
        await this.actions.verifyText(this.successMsg, 'added');
        return await this.actions.getText(this.successMsg);
    }

    async navigateToWishlist() {
        await this.actions.clickOnElement(this.wishlistNavLink);
    }

    async verifyProductInWishlist(productName: string) {
        await this.actions.verifyURL(/.*\/wishlist/);
        await this.actions.verifyText(this.wishlistPageTitle, 'Wishlist');
        await this.actions.elementVisible(this.allProductNames.filter({ hasText: productName }).first());
        const names = (await this.actions.getAllTexts(this.allProductNames)).map((n) => n.trim());
        expect(names).toContain(productName);
    }

    async addWishlistProductToCart(productName: string) {
        const row = this.wishlistRows.filter({ has: this.page.locator('td.product a', { hasText: productName }) }).first();
        await this.actions.selectCheckbox(row.locator("input[name='addtocart']"));
        await this.actions.clickOnElement(this.addToCartFromWishlistBtn);
    }
}
