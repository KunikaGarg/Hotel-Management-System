import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Room } from '../models/room.model';

@Injectable({
  providedIn: 'root'
})
export class RoomService {
  private apiUrl = `${environment.apiUrl}/rooms`;

  constructor(private http: HttpClient) { }

  getRooms(filters?: any): Observable<any> {
    let params = new HttpParams();
    if (filters) {
      Object.keys(filters).forEach(key => {
        if (filters[key]) {
          params = params.set(key, filters[key]);
        }
      });
    }
    return this.http.get<any>(this.apiUrl, { params });
  }

  getRoom(id: string): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/${id}`);
  }

  getAvailableRooms(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/available`);
  }

  checkAvailability(checkInDate?: string, checkOutDate?: string, roomType?: string): Observable<any> {
    let params = new HttpParams();
    if (checkInDate) params = params.set('checkInDate', checkInDate);
    if (checkOutDate) params = params.set('checkOutDate', checkOutDate);
    if (roomType) params = params.set('roomType', roomType);
    return this.http.get<any>(`${this.apiUrl}/check-availability`, { params });
  }

  getReservedDates(roomId: string): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/${roomId}/reserved-dates`);
  }

  createRoom(room: Room): Observable<any> {
    return this.http.post<any>(this.apiUrl, room);
  }

  updateRoom(id: string, room: Partial<Room>): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/${id}`, room);
  }

  deleteRoom(id: string): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/${id}`);
  }
}

// Made with Bob
