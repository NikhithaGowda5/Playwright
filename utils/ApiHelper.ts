import { APIResponse } from '@playwright/test';
import Ajv, { Schema } from 'ajv';

/** Assert that a response status matches the expected status before reading its body. */
export async function expectStatus(response: APIResponse, code: number): Promise<void> {
  if (response.status() !== code) {
    throw new Error(`Expected status ${code}, received ${response.status()}: ${await response.text()}`);
  }
}

/** Read the data property from a response body. */
export async function readData<T>(response: APIResponse): Promise<T> {
  const body = await response.json();
  return body.data as T;
}

/** Validate data against a JSON schema. */
export function validateSchema(data: unknown, schema: Schema): boolean {
  const ajv = new Ajv();
  return ajv.validate(schema, data) as boolean;
}
