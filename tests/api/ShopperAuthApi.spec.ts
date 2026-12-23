import { test, expect } from '@fixtures/pagefixtures';
import { ENV } from '@config/envconfig';
import { getJsonData } from '@utils/DataReader';
import { readData, validateSchema } from '@utils/ApiHelper';
import loginSchema from '../../schemas/loginData.schema.json';

type InvalidLogin = {
  label: string;
  emailKind: 'valid' | 'unknown';
  passwordKind: 'wrong' | 'empty';
};

const invalidLogins = getJsonData<InvalidLogin>('./test-data/invalidLoginApi.json');

test.describe('Shopper authentication API @api', () => {
  for (const invalidLogin of invalidLogins) {
    test(`rejects login: ${invalidLogin.label} @api`, async ({ request }) => {
      await test.step(`Send invalid login for ${invalidLogin.label}`, async () => {
        const email = invalidLogin.emailKind === 'unknown'
          ? `unknown-${Date.now()}@invalid.example`
          : ENV.apiEmail;
        const password = invalidLogin.passwordKind === 'empty'
          ? ''
          : `${ENV.apiPassword}-invalid`;
        const response = await request.post('/users/login', {
          data: { email, password, role: 'SHOPPER' },
        });
        const body = await response.text();
        console.log(`Invalid login status/body [${invalidLogin.label}]: ${response.status()} ${body}`);

        expect(response.status()).toBeGreaterThanOrEqual(400);
        expect(body).not.toContain('jwtToken');
      });
    });
  }

  test('valid login data passes login schema @api', async ({ ShopperApi }) => {
    await test.step('Log in and validate returned data', async () => {
      const response = await ShopperApi.login();
      const body = await response.text();
      console.log(`Valid login status/body: ${response.status()} ${body}`);
      expect(response.status()).toBe(200);
      const data = await readData<unknown>(response);
      expect(validateSchema(data, loginSchema)).toBeTruthy();
    });
  });
});
