import {test,expect, Page, Locator} from '@playwright/test'
import { Actions } from '@utils/Actions';

export class DescriptionPage{
private readonly page:Page;
private readonly productName:Locator;
private readonly qtyInput:Locator;
private readonly addToCartBtn:Locator;
private readonly successMsg:Locator;
private readonly shoppingCartLink:Locator;
private readonly actions:Actions

constructor(page:Page){
    this.page=page;
    this.actions=new Actions(page)
    this.productName=this.page.locator('.product-name')
    this.qtyInput=this.page.locator('.add-to-cart-panel .qty-input').first()
    this.addToCartBtn=this.page.locator("//input[@value='Add to cart']").first()
    this.successMsg=this.page.locator('.content')
    this.shoppingCartLink=this.page.getByRole('link', { name: 'Shopping cart' }).first()
}
async getProductName(){
    return await this.actions.getText(this.productName)
}
async getQuantity():Promise<number>{
    await this.actions.elementVisible(this.qtyInput)
    return parseInt(await this.actions.getInputValue(this.qtyInput),10)
}
async addToCart(){
    await this.actions.clickOnElement(this.addToCartBtn)
}
async getSuccessMsg(){
    await this.actions.verifyText(this.successMsg,'added')
    return await this.actions.getText(this.successMsg)
}
async clickShoppingCart(){
    await this.actions.elementVisible(this.shoppingCartLink)
    await this.actions.clickOnElement(this.shoppingCartLink)
}
}