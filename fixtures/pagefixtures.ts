import { test as base } from '@playwright/test';
import { Loginpage } from '@pages/LoginPage';
import { DashBoardPage } from '@pages/DashBoardPage';
import { HomePage } from '@pages/HomePage';
import { RegistrationPage } from '@pages/RegistrationPage';
import { SearchPage } from '@pages/SearchPage';
import { DescriptionPage } from '@pages/DescriptionPage';
import { ShoppingCartPage } from '@pages/ShoppingCartPage';
import { WishlistPage } from '@pages/WishlistPage';
import { ShopperApi } from '../api/ShopperApi';

type FIXTURES = {
  LoginPage: Loginpage;
  DashBoardPage: DashBoardPage;
  HomePage: HomePage;
  RegistrationPage: RegistrationPage;
  SearchPage: SearchPage;
  DescriptionPage: DescriptionPage;
  ShoppingCartPage: ShoppingCartPage;
  WishlistPage: WishlistPage;
  ShopperApi: ShopperApi;
};

export const test = base.extend<FIXTURES>({
  DashBoardPage: async ({ page }, use) => {
    await use(new DashBoardPage(page));
  },
  RegistrationPage: async ({ page }, use) => {
    await use(new RegistrationPage(page));
  },
  LoginPage: async ({ page }, use) => {
    await use(new Loginpage(page));
  },
  HomePage: async ({ page }, use) => {
    await use(new HomePage(page));
  },
  SearchPage: async ({ page }, use) => {
    await use(new SearchPage(page));
  },
  DescriptionPage: async ({ page }, use) => {
    await use(new DescriptionPage(page));
  },
  ShoppingCartPage: async ({ page }, use) => {
    await use(new ShoppingCartPage(page));
  },
  WishlistPage: async ({ page }, use) => {
    await use(new WishlistPage(page));
  },
  ShopperApi: async ({ request }, use) => {
    const shopperApi = new ShopperApi(request);
    await shopperApi.login();
    await use(shopperApi);
  },
});

export { expect } from '@playwright/test';
