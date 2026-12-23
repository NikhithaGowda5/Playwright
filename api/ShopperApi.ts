import { APIRequestContext, APIResponse } from '@playwright/test';
import { ENV } from '@config/envconfig';

export class ShopperApi {
  private readonly request: APIRequestContext;
  private userId?: number;
  private token?: string;

  constructor(request: APIRequestContext) {
    this.request = request;
  }

  /** Log in as a shopper and store the authentication values. */
  async login(): Promise<APIResponse> {
    const response = await this.request.post('/users/login', {
      data: {
        email: ENV.apiEmail,
        password: ENV.apiPassword,
        role: 'SHOPPER',
      },
    });

    const contentType = response.headers()['content-type'] ?? '';
    if (response.status() === 200 && contentType.includes('application/json')) {
      const body = await response.json();
      this.userId = body.data?.userId;
      this.token = body.data?.jwtToken;
    }
    return response;
  }

  /** Return products for a zone. */
  async getProducts(zoneId: string): Promise<APIResponse> {
    return this.request.get('/products', {
      params: { zoneId },
      headers: this.authHeaders(),
    });
  }

  /** Return a product by id. */
  async getProduct(id: number): Promise<APIResponse> {
    return this.request.get(`/products/${id}`, {
      headers: this.authHeaders(),
    });
  }

  /** Return the authenticated shopper profile. */
  async getProfile(): Promise<APIResponse> {
    this.requireUserId();
    return this.request.get(`/shoppers/${this.userId}`, {
      headers: this.authHeaders(),
    });
  }

  /** Update the authenticated shopper profile. */
  async updateProfile(data: object): Promise<APIResponse> {
    this.requireUserId();
    return this.request.patch(`/shoppers/${this.userId}`, {
      data,
      headers: this.authHeaders(),
    });
  }

  /** Add an address for the authenticated shopper. */
  async addAddress(data: object): Promise<APIResponse> {
    this.requireUserId();
    return this.request.post(`/shoppers/${this.userId}/address`, {
      data,
      headers: this.authHeaders(),
    });
  }

  /** Return all addresses for the authenticated shopper. */
  async getAddresses(): Promise<APIResponse> {
    this.requireUserId();
    return this.request.get(`/shoppers/${this.userId}/address`, {
      headers: this.authHeaders(),
    });
  }

  /** Update an address for the authenticated shopper. */
  async updateAddress(id: number, data: object): Promise<APIResponse> {
    this.requireUserId();
    return this.request.put(`/shoppers/${this.userId}/address/${id}`, {
      data,
      headers: this.authHeaders(),
    });
  }

  /** Delete an address for the authenticated shopper. */
  async deleteAddress(id: number): Promise<APIResponse> {
    this.requireUserId();
    return this.request.delete(`/shoppers/${this.userId}/address/${id}`, {
      headers: this.authHeaders(),
    });
  }

  /** Return the authenticated shopper id. */
  getAuthenticatedUserId(): number | undefined {
    return this.userId;
  }

  /** Return the authenticated shopper token. */
  getAuthenticatedToken(): string | undefined {
    return this.token;
  }

  private authHeaders(): Record<string, string> {
    return this.token ? { Authorization: `Bearer ${this.token}` } : {};
  }

  private requireUserId(): void {
    if (this.userId === undefined) {
      throw new Error('Shopper login has not been completed.');
    }
  }
}
