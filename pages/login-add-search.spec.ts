import { test, expect } from '@fixtures/Pagefixtures';
import { getJsonRecord } from '@utils/DataReader';

type RegisterData = { fname: string; lname: string; email: string; pwd: string };
type ProductData = { search: string; ProductName: string };

const reg = getJsonRecord<RegisterData>('./test-data/RegisterData.json');
const product = getJsonRecord<ProductData>('./test-data/product-data.json', 'Smartphone');
test.describe.skip('test',async()=>{
test('Registration', async ({ DashBoardPage, RegistrationPage }) => {
    await test.step('Launch Demo Web Shop and open registration page', async () => {
        await DashBoardPage.launch();
        await DashBoardPage.clickRegister();
    });

    await test.step('Submit registration details', async () => {
        await RegistrationPage.Register(reg.fname, reg.lname, reg.email, reg.pwd);
    });
});

test.describe('Logged in user tests', () => {
    test.beforeEach(async ({ DashBoardPage, LoginPage }) => {
        await DashBoardPage.launch();
        await DashBoardPage.clickLogin();
        await LoginPage.login();
    });

    test.afterEach(async ({ HomePage }) => {
        await HomePage.clickLogoutLink();
    });

    test('Verifying the book text', async ({ HomePage }) => {
        await test.step('Verify Books heading text', async () => {
            expect(await HomePage.verfyingbooktxt()).toBeTruthy();
        });
    });

    test('search product', async ({ HomePage }) => {
        await test.step('Search for product', async () => {
            await HomePage.searchProduct(product.search);
        });
    });

    test('search and addtocart', async ({ HomePage, SearchPage, DescriptionPage }) => {
        await test.step('Search and open product description page', async () => {
            await HomePage.searchProduct(product.search);
            await SearchPage.clickProductLink(product.ProductName);
        });

        await test.step('Add product to cart and open shopping cart', async () => {
            await DescriptionPage.addToCart();
            await DescriptionPage.getSuccessMsg();
            await DescriptionPage.clickShoppingCart();
        });
    });

    test('Displaying all the products', async ({ ShoppingCartPage }) => {
        await test.step('Navigate to cart and retrieve product names', async () => {
            await ShoppingCartPage.navigateToCart();
            const products = await ShoppingCartPage.getAllProductNames();
            expect(Array.isArray(products)).toBeTruthy();
        });
    });
});
})