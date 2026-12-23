import { faker } from '@faker-js/faker';
import { ENV } from '@config/envconfig';

/** Create a random address using fields accepted by the Address schema. */
export function randomAddress(): Record<string, unknown> {
  const deliverablePincodes = ['432101', '432102', '432103', '432104', '432105', '432106', '560010'];

  return {
    buildingInfo: faker.location.buildingNumber(),
    city: faker.location.city(),
    country: faker.location.country(),
    landmark: faker.location.secondaryAddress(),
    name: faker.person.fullName(),
    phone: faker.string.numeric(10),
    pincode: faker.helpers.arrayElement(deliverablePincodes),
    state: faker.location.state(),
    streetInfo: faker.location.streetAddress(),
    type: faker.word.noun(),
  };
}

/** Create a random profile update using fields accepted by ShopperRequest. */
export function randomProfileUpdate(): Record<string, unknown> {
  return {
    city: faker.location.city(),
    country: faker.location.country(),
    email: ENV.apiEmail,
    firstName: faker.person.firstName(),
    gender: faker.helpers.arrayElement(['MALE', 'FEMALE', 'OTHER']),
    lastName: faker.person.lastName(),
    password: ENV.apiPassword,
    phone: Number(faker.string.numeric(10)),
    state: faker.location.state(),
    zoneId: 'ALPHA',
  };
}
