import { test, expect } from '@fixtures/Pagefixtures';
import { getJsonRecord } from '@utils/DataReader';

type ProductData = { search: string; ProductName: string };
const laptop = getJsonRecord<ProductData>('./test-data/product-data.json', 'Laptop');
test.describe('Search Module test scenarios @smoke @regression @p1',async()=>{
    
      test.beforeEach('login to application', async ({ DashBoardPage, LoginPage }) => {
        await DashBoardPage.launch();
        await DashBoardPage.clickLogin();
        await LoginPage.login();
    });

    test.afterEach('logout from application', async ({ HomePage }) => {
        await HomePage.clickLogoutLink();
    });
test('Search for Laptop and verify the search results', async ({ page, HomePage, SearchPage }) => {

    await test.step('Search for Laptop', async () => {
        await HomePage.searchProduct(laptop.search);
    });

    await test.step('Verify search results contain expected product', async () => {
        await SearchPage.verifyProductInSearchResults(laptop.ProductName);
    });
});
})