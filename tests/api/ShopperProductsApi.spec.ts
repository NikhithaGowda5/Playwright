import fs from 'fs';
import { test, expect } from '@fixtures/pagefixtures';
import { getJsonData } from '@utils/DataReader';
import { readData, validateSchema } from '@utils/ApiHelper';
import productSchema from '../../schemas/product.schema.json';

type ApiProductId = { productId: number };

test.describe('Shopper products API @api', () => {
  test('lists ALPHA products and uses real IDs for get-by-id @api', async ({ ShopperApi }) => {
    await test.step('List ALPHA products', async () => {
      const response = await ShopperApi.getProducts('ALPHA');
      const body = await response.text();
      console.log(`Products list status/body: ${response.status()} ${body}`);
      expect(response.status()).toBe(200);
      expect(response.headers()['content-type']).toContain('application/json');
      const products = await readData<Array<Record<string, unknown>>>(response);
      expect(products.length).toBeGreaterThan(0);
      expect(validateSchema(products[0], productSchema)).toBeTruthy();

      const rows = products
        .slice(0, 3)
        .filter((product) => typeof product.productId === 'number')
        .map((product) => ({ productId: product.productId as number }));
      expect(rows.length).toBe(3);
      fs.writeFileSync('./test-data/apiProducts.json', JSON.stringify(rows, null, 2));
    });

    await test.step('Get each real product ID', async () => {
      const rows = getJsonData<ApiProductId>('./test-data/apiProducts.json');
      for (const row of rows) {
        const response = await ShopperApi.getProduct(row.productId);
        expect(response.status()).toBe(200);
        const product = await readData<Record<string, unknown>>(response);
        expect(validateSchema(product, productSchema)).toBeTruthy();
      }
    });
  });

  test('unknown product ID returns an error @api', async ({ ShopperApi }) => {
    await test.step('Request unknown product', async () => {
      const response = await ShopperApi.getProduct(999999999);
      const body = await response.text();
      console.log(`Unknown product status/body: ${response.status()} ${body}`);
      expect(response.status()).toBe(404);
    });
  });
});
