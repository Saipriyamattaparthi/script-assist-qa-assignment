
import { test, expect } from '../fixtures';
import {
  BookingClient,
  type BookingPayload
} from '../../src/api/BookingClient';

const baseBooking: BookingPayload = {
  firstname: 'Sai',
  lastname: 'Priya',
  totalprice: 150,
  depositpaid: true,
  bookingdates: {
    checkin: '2027-01-10',
    checkout: '2027-01-15'
  },
  additionalneeds: 'Breakfast'
};

test.describe('Restful Booker API', () => {

  test('creates, retrieves, updates, patches and deletes a booking @smoke',
    async ({ apiRequest }) => {

      const api = new BookingClient(apiRequest);

      const created = await api.create(baseBooking);
      expect(created.status()).toBe(200);

      const createdBody = await created.json() as {
        bookingid: number;
        booking: BookingPayload;
      };

      const id = createdBody.bookingid;

      expect(id).toBeGreaterThan(0);
      expect(createdBody.booking.firstname).toBe(baseBooking.firstname);

      try {
        const retrieved = await api.get(id);
        expect(retrieved.status()).toBe(200);

        const retrievedBody = await retrieved.json();
        expect(retrievedBody.lastname).toBe(baseBooking.lastname);

        const token = await api.createToken();

        const replacement = {
          ...baseBooking,
          firstname: 'Updated',
          totalprice: 250
        };

        const put = await api.update(id, replacement, token);
        expect(put.status()).toBe(200);

        expect((await put.json()).firstname).toBe('Updated');

        const patch = await api.patch(
          id,
          { additionalneeds: 'Late checkout' },
          token
        );

        expect(patch.status()).toBe(200);
        expect((await patch.json()).additionalneeds)
          .toBe('Late checkout');

        const deletion = await api.delete(id, token);
        expect(deletion.status()).toBe(201);

        expect((await api.get(id)).status()).toBe(404);

      } finally {
        // Best-effort cleanup if the test fails before deletion.
        try {
          const check = await api.get(id);

          if (check.ok()) {
            const token = await api.createToken();
            await api.delete(id, token);
          }
        } catch {
          console.warn(`Cleanup could not complete for booking ${id}`);
        }
      }
    }
  );

  test('rejects invalid authentication credentials',
    async ({ apiRequest }) => {

      const response = await apiRequest.post('/auth', {
        data: {
          username: 'wrong',
          password: 'wrong'
        }
      });

      expect(response.status()).toBe(200);

      const body = await response.json();
      expect(body.reason).toBeTruthy();
    }
  );

  test('returns not found for a missing booking ID',
    async ({ apiRequest }) => {

      const response = await apiRequest.get('/booking/999999999');

      expect(response.status()).toBe(404);
    }
  );

  test('does not create a booking from an invalid payload',
    async ({ apiRequest }) => {

      const response = await apiRequest.post('/booking', {
        data: {
          firstname: 'Only first name'
        }
      });

      expect([400, 500]).toContain(response.status());
    }
  );

  test('rejects update without authentication',
    async ({ apiRequest }) => {

      const api = new BookingClient(apiRequest);

      const created = await api.create(baseBooking);
      expect(created.status()).toBe(200);

      const id = (await created.json()).bookingid as number;

      try {
        const response = await apiRequest.put(`/booking/${id}`, {
          data: baseBooking
        });

        expect([401, 403]).toContain(response.status());

      } finally {
        try {
          const token = await api.createToken();
          await api.delete(id, token);
        } catch {
          console.warn(`Cleanup could not complete for booking ${id}`);
        }
      }
    }
  );
});
