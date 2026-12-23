import { test, expect } from '@fixtures/pagefixtures';
import { ENV } from '@config/envconfig';
import { faker } from '@faker-js/faker';
import { readData } from '@utils/ApiHelper';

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
      const response = await request.get(`shoppers/${shopperId}`);
      expect(response.status()).toBeGreaterThanOrEqual(400);
    });

    await test.step('Request profile with a wrong token', async () => {
      const shopperId = ShopperApi.getAuthenticatedUserId();
      const response = await request.get(`shoppers/${shopperId}`, {
        headers: { Authorization: 'Bearer invalid-api-token' },
      });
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
      const profileResponse = await ShopperApi.getProfile();
      expect(profileResponse.status()).toBe(200);
      const profile = await readData<{
        country: string;
        firstName: string;
        gender: string;
        lastName: string;
        phone: string | number;
        state: string;
        zoneId?: string;
      }>(profileResponse);
      expect(typeof profile.country).toBe('string');
      expect(typeof profile.firstName).toBe('string');
      expect(typeof profile.gender).toBe('string');
      expect(typeof profile.lastName).toBe('string');
      expect(Number.isSafeInteger(Number(profile.phone))).toBeTruthy();
      expect(typeof profile.state).toBe('string');
      changedCity = faker.location.city();

      const data = {
        city: changedCity,
        country: profile.country,
        email: ENV.apiEmail,
        firstName: profile.firstName,
        gender: profile.gender,
        lastName: profile.lastName,
        password: ENV.apiPassword,
        phone: Number(profile.phone),
        state: profile.state,
        zoneId: profile.zoneId ?? 'ALPHA',
      };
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
