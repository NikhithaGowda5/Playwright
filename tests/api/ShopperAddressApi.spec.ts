import { test, expect } from '@fixtures/pagefixtures';
import { readData } from '@utils/ApiHelper';
import { randomAddress } from '@utils/FakerData';

test.describe.serial('Shopper address API @api', () => {
  let addressId: number | undefined;

  test.afterAll(async ({ ShopperApi }) => {
    if (addressId !== undefined) {
      await test.step('Clean up remaining address', async () => {
        await ShopperApi.deleteAddress(addressId as number);
      });
    }
  });

  test('adds, gets, updates, and deletes an address @api', async ({ ShopperApi }) => {
    if (ShopperApi.getAuthenticatedUserId() === undefined) {
      test.skip(true, 'Login did not return a shopper userId, so address operations are unavailable.');
      return;
    }

    let updatedAddress: Record<string, unknown>;

    await test.step('Add address', async () => {
      const response = await ShopperApi.addAddress(randomAddress());
      expect(response.status()).toBe(201);
      const address = await readData<Record<string, unknown>>(response);
      addressId = address.addressId as number;
      expect(addressId).toBeDefined();
    });

    await test.step('Get addresses and verify added address', async () => {
      const response = await ShopperApi.getAddresses();
      expect(response.status()).toBe(200);
      const addresses = await readData<Array<Record<string, unknown>>>(response);
      expect(addresses.some((address) => address.addressId === addressId)).toBeTruthy();
    });

    await test.step('Update address', async () => {
      updatedAddress = randomAddress();
      updatedAddress.addressId = addressId;
      const response = await ShopperApi.updateAddress(addressId as number, updatedAddress);
      expect(response.status()).toBe(200);
    });

    await test.step('Verify updated address', async () => {
      const response = await ShopperApi.getAddresses();
      expect(response.status()).toBe(200);
      const addresses = await readData<Array<Record<string, unknown>>>(response);
      const address = addresses.find((item) => item.addressId === addressId);
      expect(address?.buildingInfo).toBe(updatedAddress.buildingInfo);
    });

    await test.step('Delete address', async () => {
      const deletedAddressId = addressId as number;
      const response = await ShopperApi.deleteAddress(deletedAddressId);
      expect([200, 204]).toContain(response.status());
      addressId = undefined;

      await test.step('Verify address is gone', async () => {
        const getResponse = await ShopperApi.getAddresses();
        expect(getResponse.status()).toBe(200);
        const addresses = await readData<Array<Record<string, unknown>>>(getResponse);
        expect(addresses.some((address) => address.addressId === deletedAddressId)).toBeFalsy();
      });
    });
  });
});
