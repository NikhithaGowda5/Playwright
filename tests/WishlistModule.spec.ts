import { test, expect } from '@fixtures/Pagefixtures';
import { getJsonRecord } from '@utils/DataReader';

type ProductData = { search: string; ProductName: string };
const product = getJsonRecord<ProductData>('./test-data/product-data.json', 'Smartphone');

test.describe('wishlist module test scenarios',async()=>{
    test.describe.configure({ mode: 'serial' });

    test.beforeEach('login to application', async ({ DashBoardPage, LoginPage }) => {
        await DashBoardPage.launch();
        await DashBoardPage.clickLogin();
        await LoginPage.login();
    });

    test.afterEach('logout from application', async ({ HomePage }) => {
        await HomePage.clickLogoutLink();
    });

    test('Add product to wishlist and verify the product @smoke @p1 @wishlist ', async ({HomePage,SearchPage,DescriptionPage,WishlistPage}) => {
        await test.step('Search and open product description page', async () => {
            await HomePage.searchProduct(product.search);
            await SearchPage.clickProductLink(product.ProductName);
            expect(await DescriptionPage.getProductName()).toBe(product.ProductName);
        });

        await test.step('Add product to wishlist', async () => {
            await WishlistPage.addToWishlist();
            expect(await WishlistPage.getSuccessMsg()).toContain('The product has been added to your wishlist');
        });

        await test.step('Navigate to wishlist and verify product', async () => {
            await WishlistPage.navigateToWishlist();
            await WishlistPage.verifyProductInWishlist(product.ProductName);
        });
    });

    test('Add product from wishlist to shopping cart and verify in cart @regression @p2 @wishlist', async ({WishlistPage,ShoppingCartPage}) => {
        await test.step('Navigate to wishlist and verify product', async () => {
            await WishlistPage.navigateToWishlist();
            await WishlistPage.verifyProductInWishlist(product.ProductName);
        });

        await test.step('Move product from wishlist to shopping cart', async () => {
            await WishlistPage.addWishlistProductToCart(product.ProductName);
        });

        await test.step('Verify product is in shopping cart', async () => {
            await ShoppingCartPage.verifyProductInCart(product.ProductName);
        });
    });
});
