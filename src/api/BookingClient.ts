import type { APIRequestContext, APIResponse } from '@playwright/test';

export interface BookingPayload {
  firstname: string; lastname: string; totalprice: number; depositpaid: boolean;
  bookingdates: { checkin: string; checkout: string }; additionalneeds?: string;
}

export class BookingClient {
  constructor(private readonly request: APIRequestContext) {}
  async create(payload: BookingPayload): Promise<APIResponse> { return this.request.post('/booking', { data: payload }); }
  async get(id: number): Promise<APIResponse> { return this.request.get(`/booking/${id}`); }
  async update(id: number, payload: BookingPayload, token: string): Promise<APIResponse> {
    return this.request.put(`/booking/${id}`, { data: payload, headers: { Cookie: `token=${token}` } });
  }
  async patch(id: number, payload: Partial<BookingPayload>, token: string): Promise<APIResponse> {
    return this.request.patch(`/booking/${id}`, { data: payload, headers: { Cookie: `token=${token}` } });
  }
  async delete(id: number, token: string): Promise<APIResponse> {
    return this.request.delete(`/booking/${id}`, { headers: { Cookie: `token=${token}` } });
  }
  async createToken(username = 'admin', password = 'password123'): Promise<string> {
    const response = await this.request.post('/auth', { data: { username, password } });
    if (!response.ok()) throw new Error(`Token creation failed: ${response.status()}`);
    const body = await response.json() as { token: string };
    return body.token;
  }
}
