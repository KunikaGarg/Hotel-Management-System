import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Booking } from '../models/booking.model';

@Injectable({
  providedIn: 'root'
})
export class BookingService {
  private apiUrl = `${environment.apiUrl}/bookings`;

  constructor(private http: HttpClient) { }

  getBookings(): Observable<any> {
    return this.http.get<any>(this.apiUrl);
  }

  getBooking(id: string): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/${id}`);
  }

  createBooking(booking: Partial<Booking>): Observable<any> {
    return this.http.post<any>(this.apiUrl, booking);
  }

  updateBooking(id: string, booking: Partial<Booking>): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/${id}`, booking);
  }

  cancelBooking(id: string): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/${id}/cancel`, {});
  }

  checkIn(id: string): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/${id}/checkin`, {});
  }

  checkOut(id: string): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/${id}/checkout`, {});
  }

  markAsPaid(id: string): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/${id}/payment/paid`, {});
  }

  // Help request methods
  submitHelpRequest(id: string, description: string): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/${id}/help`, { description });
  }

  getHelpRequests(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/help/requests`);
  }

  assignHelpRequest(id: string, staffId: string, notes?: string): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/${id}/help/assign`, { staffId, notes });
  }

  resolveHelpRequest(id: string): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/${id}/help/resolve`, {});
  }

  getAssignedHelpRequests(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/help/assigned`);
  }

  // Create booking with new guest user
  createBookingWithGuest(bookingData: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/create-with-guest`, bookingData);
  }

  // Extend checkout date
  extendCheckout(id: string, newCheckOutDate: string): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/${id}/extend-checkout`, { newCheckOutDate });
  }

  // Auto-extend overdue bookings
  autoExtendOverdue(): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/auto-extend/overdue`, {});
  }
}

// Made with Bob
