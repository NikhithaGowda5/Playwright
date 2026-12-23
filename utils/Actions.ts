import { Page, Locator, expect } from '@playwright/test';

export class Actions {
  private readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  // ---------------- CLICK ACTIONS ----------------

  async clickOnElement(element: Locator) {
    await element.click();
  }

  async doubleClick(element: Locator) {
    await element.dblclick();
  }

  async hoverOnElement(element: Locator) {
    await element.hover();
  }

  // ---------------- TEXT ACTIONS ----------------

  async enterText(element: Locator, value: string) {
    await element.fill(value);
  }

  async clearText(element: Locator) {
    await element.clear();
  }

  async getText(element: Locator): Promise<string> {
    return (await element.innerText()).trim();
  }

  async getInputValue(element: Locator): Promise<string> {
    return await element.inputValue();
  }

  async getAllTexts(element: Locator): Promise<string[]> {
    return await element.allInnerTexts();
  }

  // ---------------- KEYBOARD ACTIONS ----------------

  async pressKey(element: Locator, key: string) {
    await element.press(key);
  }

  async pressPageKey(key: string) {
    await this.page.keyboard.press(key);
  }

  // ---------------- CHECKBOX AND RADIO ----------------

  async selectCheckbox(element: Locator) {
    await element.check();
  }

  async unselectCheckbox(element: Locator) {
    await element.uncheck();
  }

  async selectRadioButton(element: Locator) {
    await element.check();
  }

  // ---------------- DROPDOWN ACTIONS ----------------

  async selectDropdown(element: Locator, value: string) {
    await element.selectOption(value);
  }

  async selectDropdownByLabel(element: Locator, label: string) {
    await element.selectOption({ label });
  }

  // ---------------- ELEMENT INFORMATION ----------------

  async getAttributeValue(
    element: Locator,
    attributeName: string
  ): Promise<string | null> {
    return await element.getAttribute(attributeName);
  }

  async getElementCount(element: Locator): Promise<number> {
    return await element.count();
  }

  async getTextFromList(element: Locator): Promise<string[]> {
    return await element.allTextContents();
  }

  // ---------------- WAIT ACTIONS ----------------

  async elementVisible(element: Locator) {
    await expect(element).toBeVisible();
  }

  async waitForElement(element: Locator) {
    await element.waitFor({ state: 'visible' });
  }

  async waitForElementHidden(element: Locator) {
    await element.waitFor({ state: 'hidden' });
  }

  // ---------------- VERIFICATION ACTIONS ----------------

  async verifyText(element: Locator, expectedText: string) {
    await expect(element).toContainText(expectedText);
  }

  async verifyTextEquals(element: Locator, expectedText: string) {
    await expect(element).toHaveText(expectedText);
  }

  async verifyTextContains(element: Locator, expectedText: string) {
    await expect(element).toContainText(expectedText);
  }

  async verifyElementEnabled(element: Locator) {
    await expect(element).toBeEnabled();
  }

  async verifyElementDisabled(element: Locator) {
    await expect(element).toBeDisabled();
  }

  async verifyElementChecked(element: Locator) {
    await expect(element).toBeChecked();
  }

  async verifyElementUnchecked(element: Locator) {
    await expect(element).not.toBeChecked();
  }

  async verifyURL(expectedURL: string | RegExp) {
    await expect(this.page).toHaveURL(expectedURL);
  }

  async verifyTitle(expectedTitle: string | RegExp) {
    await expect(this.page).toHaveTitle(expectedTitle);
  }

  async verifyProductInList(
    allElement: Locator,
    productName: string
  ) {
    const allText = await allElement.allInnerTexts();
    expect(allText).toContain(productName);
  }

  // ---------------- SCROLL ACTION ----------------

  async scrollToElement(element: Locator) {
    await element.scrollIntoViewIfNeeded();
  }

  // ---------------- NUMBER EXTRACTION ----------------

  async captureNumberFromText(element: Locator): Promise<number> {
    const text = (await element.innerText()).trim();
    const number = parseFloat(text);

    if (Number.isNaN(number)) {
      throw new Error(`Unable to extract a number from: ${text}`);
    }

    return number;
  }

  // ---------------- ALERT HANDLING ----------------

  async handleAlert(action: () => Promise<void>): Promise<string> {
    const dialogPromise = this.page.waitForEvent('dialog');

    const [dialog] = await Promise.all([
      dialogPromise,
      action()
    ]);

    const message = dialog.message();
    await dialog.accept();

    return message;
  }

  // ---------------- CHILD TAB HANDLING ----------------

  async getChildTab(action: () => Promise<void>): Promise<Page> {
    const [childTab] = await Promise.all([
      this.page.waitForEvent('popup'),
      action()
    ]);

    await childTab.waitForLoadState('domcontentloaded');

    return childTab;
  }
}
