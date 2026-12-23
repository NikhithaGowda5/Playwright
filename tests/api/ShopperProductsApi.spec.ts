import { test, expect } from '@fixtures/pagefixtures';
import { readData, validateSchema } from '@utils/ApiHelper';
import productSchema from '../../schemas/product.schema.json';

test.describe('Shopper products API @api', () => {
  test('lists ALPHA products and uses real IDs for get-by-id @api', async ({ ShopperApi }) => {
    await test.step('List ALPHA products and collect real IDs', async () => {
      const response = await ShopperApi.getProducts('ALPHA');
      expect(response.status()).toBe(200);
      expect(response.headers()['content-type']).toContain('application/json');
      const products = await readData<Array<Record<string, unknown>>>(response);
      expect(products.length).toBeGreaterThan(0);
      expect(validateSchema(products[0], productSchema)).toBeTruthy();

      const productIds = products
        .filter((product) => typeof product.productId === 'number')
        .slice(0, 3)
        .map((product) => product.productId as number);
      expect(productIds.length).toBeGreaterThan(0);

      await test.step('Get each real product ID', async () => {
        for (const productId of productIds) {
          const response = await ShopperApi.getProduct(productId);
          expect(response.status()).toBe(200);
          const product = await readData<Record<string, unknown>>(response);
          expect(validateSchema(product, productSchema)).toBeTruthy();
        }
      });
    });
  });

  test('unknown product ID returns an error @api', async ({ ShopperApi }) => {
    await test.step('Request unknown product', async () => {
      const response = await ShopperApi.getProduct(999999999);
      expect(response.status()).toBeGreaterThanOrEqual(400);
      expect(response.status()).toBeLessThan(500);
    });
  });
});
