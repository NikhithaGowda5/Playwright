import { ENV } from "@config/envconfig";
import {test,expect, Page, Locator} from "@playwright/test"
import { Actions } from "@utils/Actions";

export class Loginpage{
private readonly page:Page
private readonly emailTbx:Locator;
private readonly pwdTbx:Locator;
private readonly checkBox:Locator;
private readonly loginBtn:Locator;
private readonly actions:Actions;

constructor(page:Page){
    this.page=page;
    this.actions=new Actions(page);
    this.emailTbx=this.page.getByRole('textbox', { name: 'Email:'})
    this.pwdTbx=this. page.getByRole('textbox', { name: 'Password:'})
    this.checkBox=this.page.getByRole('checkbox', { name: 'Remember me?'})
    this.loginBtn=this.page.getByRole('button', { name: 'Log in' })
}

async login(){
    await this.actions.enterText(this.emailTbx,ENV.email)
    await this.actions.enterText(this.pwdTbx,ENV.pwd)
    await this.actions.selectCheckbox(this.checkBox)
    await this.actions.clickOnElement(this.loginBtn)
}
}
