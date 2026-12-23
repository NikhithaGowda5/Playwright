import { expect, Locator, Page } from '@playwright/test';
import { Actions } from '@utils/Actions';

export class SearchPage {
    private readonly page: Page;
    private readonly actions: Actions;
    private readonly smartPhoneLink: Locator;
    private readonly laptopLink: Locator;
    private readonly jeansLink: Locator;
    private readonly searchResultTitles: Locator;

    constructor(page: Page) {
        this.page = page;
        this.actions = new Actions(page);
        this.smartPhoneLink = page.getByRole('link', { name: 'Smartphone', exact: true }).first();
        this.laptopLink = page.getByRole('link', { name: 'Laptop' }).first();
        this.jeansLink = page.getByRole('link', { name: 'Jeans' }).first();
        this.searchResultTitles = page.locator('.search-results .product-title a');
    }

    async clickSmartPhoneLink() {
        await this.actions.clickOnElement(this.smartPhoneLink);
    }
    async clickLaptopLink() {
        await this.actions.clickOnElement(this.laptopLink);
    }
    async clickJeansLink() {
        await this.actions.clickOnElement(this.jeansLink);
    }
    async clickProductLink(productName: string) {
        await this.actions.clickOnElement(this.page.getByRole('link', { name: productName, exact: true }).first());
    }
    async getSearchResultProductNames(): Promise<string[]> {
        const names = await this.actions.getAllTexts(this.searchResultTitles);
        return names.map((n) => n.trim());
    }
    async verifySearchResultsNotEmpty(): Promise<string[]> {
        await this.actions.elementVisible(this.searchResultTitles.first());
        const names = await this.getSearchResultProductNames();
        expect(names.length).toBeGreaterThan(0);
        return names;
    }
    async verifyProductInSearchResults(expectedProductName: string) {
        const names = await this.verifySearchResultsNotEmpty();
        expect(names).toContain(expectedProductName);
    }
}
