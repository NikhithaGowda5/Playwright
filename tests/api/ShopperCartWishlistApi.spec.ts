import { test, expect } from '@fixtures/pagefixtures';
import { readData } from '@utils/ApiHelper';

test.describe.serial('Shopper cart and wishlist API @api', () => {
  test('updates an existing cart item quantity when an item ID is available @api', async ({ request, ShopperApi }) => {
    await test.step('Get cart and inspect existing items', async () => {
      const shopperId = ShopperApi.getAuthenticatedUserId();
      const token = ShopperApi.getAuthenticatedToken();
      const response = await request.get(`/shoppers/${shopperId}/carts`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const body = await response.text();
      console.log(`Cart status/body: ${response.status()} ${body}`);
      expect(response.status()).toBe(200);
      if (!response.headers()['content-type']?.includes('application/json')) {
        test.skip(true, 'Cart route returned non-JSON, so no Swagger-confirmed itemId is available.');
        return;
      }

      const cart = JSON.parse(body).data as Array<Record<string, unknown>>;
      const itemIdValue = cart.find((item) =>
        typeof item.itemId === 'number' || typeof item.id === 'number'
      );
      const itemId = itemIdValue
        ? (itemIdValue.itemId as number | undefined) ?? (itemIdValue.id as number)
        : undefined;

      if (itemId === undefined) {
        test.skip(true, 'Swagger Item does not expose an itemId, so no cart quantity update can be safely formed.');
        return;
      }

      const productId = itemIdValue?.productId as number;
      const quantity = typeof itemIdValue?.quantity === 'number'
        ? itemIdValue.quantity + 1
        : 1;
      const updateResponse = await request.put(`/shoppers/${shopperId}/carts/${itemId}`, {
        data: { productId, quantity },
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const updateBody = await updateResponse.text();
      console.log(`Cart quantity update status/body: ${updateResponse.status()} ${updateBody}`);
      expect(updateResponse.status()).toBe(200);
    });
  });

  test('adds, gets, and removes a real wishlist item @api', async ({ request, ShopperApi }) => {
    const shopperId = ShopperApi.getAuthenticatedUserId();
    const token = ShopperApi.getAuthenticatedToken();
    const headers: Record<string, string> = token
      ? { Authorization: `Bearer ${token}` }
      : {};
    let productId: number | undefined;

    if (ShopperApi.getAuthenticatedUserId() === undefined) {
      test.skip(true, 'Login did not return a shopper userId, so wishlist operations are unavailable.');
      return;
    }

    await test.step('Find a real product ID', async () => {
      const response = await ShopperApi.getProducts('ALPHA');
      expect(response.status()).toBe(200);
      const products = await readData<Array<Record<string, unknown>>>(response);
      productId = products.find((product) => typeof product.productId === 'number')?.productId as number;
      expect(productId).toBeDefined();
    });

    await test.step('Add product to wishlist', async () => {
      const response = await request.post(`/shoppers/${shopperId}/wishlist`, {
        data: { productId, quantity: 1 },
        headers,
      });
      const body = await response.text();
      console.log(`Wishlist add status/body: ${response.status()} ${body}`);
      expect(response.status()).toBe(201);
    });

    await test.step('Get wishlist and verify product', async () => {
      const response = await request.get(`/shoppers/${shopperId}/wishlist`, { headers });
      const body = await response.text();
      console.log(`Wishlist get status/body: ${response.status()} ${body}`);
      expect(response.status()).toBe(200);
      const items = JSON.parse(body).data as Array<Record<string, unknown>>;
      expect(items.some((item) => item.productId === productId)).toBeTruthy();
    });

    await test.step('Remove product from wishlist', async () => {
      const response = await request.delete(`/shoppers/${shopperId}/wishlist/${productId}`, { headers });
      const body = await response.text();
      console.log(`Wishlist remove status/body: ${response.status()} ${body}`);
      expect(response.status()).toBe(204);
    });

    await test.step('Verify wishlist removal', async () => {
      const response = await request.get(`/shoppers/${shopperId}/wishlist`, { headers });
      expect(response.status()).toBe(200);
      const items = await readData<Array<Record<string, unknown>>>(response);
      expect(items.some((item) => item.productId === productId)).toBeFalsy();
    });
  });
});
