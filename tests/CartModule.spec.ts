import { test, expect } from '@fixtures/Pagefixtures';
import { getCsvData, getJsonRecord } from '@utils/DataReader';

type CsvProductData = { search: string; productname: string };
type JsonProductData = { search: string; ProductName: string };

const csvData = getCsvData<CsvProductData[]>('./test-data/product-data.csv');
const product = getJsonRecord<JsonProductData>('./test-data/product-data.json', 'Smartphone');

test('Registration', async ({ page,DashBoardPage,RegistrationPage }) => {
    
await DashBoardPage.launch();
DashBoardPage.clickRegister();
await RegistrationPage.Register("nikki", "n", "nikki53@gmail.com", "123456");
}) 

test.describe('cart module test scenarios', () => {
    test.describe.configure({ mode: 'serial' });
    const addedQuantities: Record<string, number> = {};

    test.beforeEach('login to application', async ({ DashBoardPage, LoginPage }) => {
        await DashBoardPage.launch();
        await DashBoardPage.clickLogin();
        await LoginPage.login();
    });

    test.afterEach('logout from application', async ({ HomePage }) => {
        await HomePage.clickLogoutLink();
    });

    for (const details of csvData) {
        test(`add ${details.search} to cart @smoke @p1 @cart`, async ({ HomePage, SearchPage, DescriptionPage, ShoppingCartPage }) => {
            await test.step('Search and open product page', async () => {
                await HomePage.searchProduct(details.search);
                await SearchPage.clickProductLink(details.productname);
            });

            const addedQty = await test.step('Take adding quantity and add product to shopping cart', async () => {
                const qty = await DescriptionPage.getQuantity();
                expect(qty).toBeGreaterThan(0);
                addedQuantities[details.productname] = qty;
                await DescriptionPage.addToCart();
                await DescriptionPage.getSuccessMsg();
                return qty;
            });

            await test.step('Verify product and quantity in shopping cart', async () => {
                await DescriptionPage.clickShoppingCart();
                await ShoppingCartPage.verifyAllProductNames(details.productname);
                expect(await ShoppingCartPage.getProductQuantity(details.productname)).toBeGreaterThanOrEqual(addedQty);
            });
        });
    }

    test('Increase quantity of an added item in shopping cart @regression @p2 @cart', async ({ ShoppingCartPage }) => {
        const incrementQty = addedQuantities[product.ProductName] ?? 1;

        const previousQty = await test.step('Navigate to shopping cart and get current quantity', async () => {
            await ShoppingCartPage.navigateToCart();
            await ShoppingCartPage.verifyProductInCart(product.ProductName);
            return await ShoppingCartPage.getProductQuantity(product.ProductName);
        });

        await test.step('Increase quantity and update shopping cart', async () => {
            await ShoppingCartPage.increaseProductQuantity(product.ProductName, incrementQty);
        });

        await test.step('Verify updated quantity from application', async () => {
            const currentQty = await ShoppingCartPage.getProductQuantity(product.ProductName);
            expect(currentQty).toBe(previousQty + incrementQty);
            await ShoppingCartPage.verifyProductQuantity(product.ProductName, previousQty + incrementQty);
        });
    });

    test('Remove product from shopping cart and verify empty cart @regression @p3 @cart', async ({ ShoppingCartPage }) => {
        await test.step('Navigate to shopping cart and verify product', async () => {
            await ShoppingCartPage.navigateToCart();
            await ShoppingCartPage.verifyProductInCart(product.ProductName);
        });

        await test.step('Remove product from shopping cart', async () => {
            await ShoppingCartPage.removeProduct(product.ProductName);
            await ShoppingCartPage.clearCartIfNotEmpty();
        });

        await test.step('Verify shopping cart is empty', async () => {
            await ShoppingCartPage.verifyCartIsEmpty();
        });
    });
});