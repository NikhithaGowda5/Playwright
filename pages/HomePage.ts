import { Locator, Page } from '@playwright/test';
import { Actions } from '@utils/Actions';

export class HomePage {
    private readonly page: Page;
    private readonly actions: Actions;
    private readonly searchTbx: Locator;
    private readonly searchBtn: Locator;
    private readonly booksLink: Locator;
    private readonly book: Locator;
    private readonly logoutLink: Locator;

    constructor(page: Page) {
        this.page = page;
        this.actions = new Actions(page);
        this.booksLink = page.locator('.top-menu a[href="/books"]');
        this.book = page.locator("//h1[text()='Books']");
        this.searchTbx = page.locator('#small-searchterms');
        this.searchBtn = page.getByRole('button', { name: 'Search' });
        this.logoutLink = page.getByRole('link', { name: 'Log out' });
    }

    async verfyingbooktxt() {
        await this.actions.clickOnElement(this.booksLink);
        await this.actions.verifyText(this.book, 'Books');
        return await this.actions.getText(this.book);
    }

    async navigateToSearchBox() {
        await this.actions.elementVisible(this.searchTbx);
        await this.actions.clickOnElement(this.searchTbx);
    }

    async searchforProduct(productName: string) {
        await this.actions.enterText(this.searchTbx, productName);
    }

    async clickSearchBtn() {
        await this.actions.clickOnElement(this.searchBtn);
    }

    async searchProduct(productName: string) {
        await this.navigateToSearchBox();
        await this.searchforProduct(productName);
        await this.clickSearchBtn();
    }

    async clickLogoutLink() {
        await this.actions.clickOnElement(this.logoutLink);
    }
}
