import { test, expect } from '@fixtures/pagefixtures';
import { ENV } from '@config/envconfig';
import { readData } from '@utils/ApiHelper';
import { randomProfileUpdate } from '@utils/FakerData';

test.describe('Shopper profile API @api', () => {
  test('gets profile and rejects missing or wrong tokens @api', async ({ request, ShopperApi }) => {
    if (ShopperApi.getAuthenticatedUserId() === undefined) {
      test.skip(true, 'Login did not return a shopper userId, so authenticated profile requests are unavailable.');
      return;
    }

    await test.step('Get authenticated profile', async () => {
      const response = await ShopperApi.getProfile();
      expect(response.status()).toBe(200);
      const profile = await readData<Record<string, unknown>>(response);
      expect(profile.email).toBe(ENV.apiEmail);
    });

    await test.step('Request profile without a token', async () => {
      const shopperId = ShopperApi.getAuthenticatedUserId();
      const response = await request.get(`/shoppers/${shopperId}`);
      const body = await response.text();
      console.log(`No-token profile status/body: ${response.status()} ${body}`);
      expect(response.status()).toBeGreaterThanOrEqual(400);
    });

    await test.step('Request profile with a wrong token', async () => {
      const shopperId = ShopperApi.getAuthenticatedUserId();
      const response = await request.get(`/shoppers/${shopperId}`, {
        headers: { Authorization: 'Bearer invalid-api-token' },
      });
      const body = await response.text();
      console.log(`Wrong-token profile status/body: ${response.status()} ${body}`);
      expect(response.status()).toBeGreaterThanOrEqual(400);
    });
  });

  test('patches and verifies profile @api', async ({ ShopperApi }) => {
    if (ShopperApi.getAuthenticatedUserId() === undefined) {
      test.skip(true, 'Login did not return a shopper userId, so profile PATCH is unavailable.');
      return;
    }

    let changedCity = '';

    await test.step('Patch profile', async () => {
      const data = randomProfileUpdate();
      changedCity = data.city as string;
      const response = await ShopperApi.updateProfile(data);
      expect(response.status()).toBe(200);
    });

    await test.step('Get profile and verify changed field', async () => {
      const response = await ShopperApi.getProfile();
      expect(response.status()).toBe(200);
      const profile = await readData<Record<string, unknown>>(response);
      expect(profile.city).toBe(changedCity);
      expect(profile.email).toBe(ENV.apiEmail);
    });
  });
});
