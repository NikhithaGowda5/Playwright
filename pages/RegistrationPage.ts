import { Locator, Page } from "@playwright/test";
import { Actions } from "@utils/Actions";

export class RegistrationPage {
    private readonly page: Page;
    private readonly GenderBtn: Locator;
    private readonly FirstName: Locator;
    private readonly LastName: Locator;
    private readonly Email: Locator;
    private readonly Pwd: Locator;
    private readonly ConfirmPwd: Locator;
    private readonly RegisterBtn: Locator;
    private readonly resultMsg: Locator;
    private readonly actions: Actions;

    constructor(page: Page) {
        this.page = page;
        this.actions = new Actions(page);
        this.GenderBtn = this.page.getByRole('radio', { name: 'FeMale' });
        this.FirstName = this.page.getByLabel('First name:');
        this.LastName = this.page.getByLabel('Last name:');
        this.Email = this.page.getByLabel('Email:');
        this.Pwd = this.page.getByLabel('Password:').first();
        this.ConfirmPwd = this.page.getByLabel('Confirm password:');
        this.RegisterBtn = this.page.getByRole('button', { name: 'Register' });
        this.resultMsg = this.page.locator('.result');
    }

    async Register(firstName: string, lastName: string, email: string, password: string) {
        await this.actions.clickOnElement(this.GenderBtn);
        await this.actions.enterText(this.FirstName, firstName);
        await this.actions.enterText(this.LastName, lastName);
        await this.actions.enterText(this.Email, email);
        await this.actions.enterText(this.Pwd, password);
        await this.actions.enterText(this.ConfirmPwd, password);
        await this.actions.clickOnElement(this.RegisterBtn);
    }

    async verifyRegistrationSuccess() {
        await this.actions.verifyText(this.resultMsg, 'Your registration completed');
    }
}
