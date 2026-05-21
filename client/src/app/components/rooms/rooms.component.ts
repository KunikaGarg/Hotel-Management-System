import { Component, OnInit } from '@angular/core';
import { RoomService } from '../../services/room.service';

@Component({
  selector: 'app-rooms',
  templateUrl: './rooms.component.html',
  styleUrls: ['./rooms.component.css']
})
export class RoomsComponent implements OnInit {
  rooms: any[] = [];
  filteredRooms: any[] = [];
  loading = true;
  error = '';
  private failedImages: { [key: string]: boolean } = {};
  
  // Filter properties
  selectedDate: string = '';
  selectedRoomType: string = '';
  roomTypes: string[] = [];
  today = new Date().toISOString().split('T')[0];
  showFilters = false;

  constructor(private roomService: RoomService) { }

  ngOnInit() {
    this.loadRooms();
  }

  loadRooms() {
    this.loading = true;
    this.error = '';
    
    // If date is selected, check availability for that date
    if (this.selectedDate) {
      const checkOutDate = new Date(this.selectedDate);
      checkOutDate.setDate(checkOutDate.getDate() + 1);
      const checkOut = checkOutDate.toISOString().split('T')[0];
      
      this.roomService.checkAvailability(this.selectedDate, checkOut, this.selectedRoomType)
        .subscribe(
          data => {
            this.processRooms(data.data || [], true);
            this.loading = false;
          },
          error => {
            this.error = 'Failed to load rooms';
            this.loading = false;
          }
        );
    } else {
      // Load all rooms with current status
      this.roomService.getRooms()
        .subscribe(
          data => {
            this.processRooms(data.data || [], false);
            this.loading = false;
          },
          error => {
            this.error = 'Failed to load rooms';
            this.loading = false;
          }
        );
    }
  }

  processRooms(rooms: any[], checkingAvailability: boolean) {
    this.rooms = rooms.map(room => {
      const normalizedImages = this.normalizeRoomImages(room);
      return {
        ...room,
        images: normalizedImages,
        imageUrl: normalizedImages[0] || this.getFallbackImage(room),
        displayStatus: checkingAvailability
          ? (room.availableForDates ? 'available' : 'reserved')
          : room.status
      };
    }).sort((a, b) => {
      // Sort by room number in ascending order
      const roomNumA = parseInt(a.roomNumber) || 0;
      const roomNumB = parseInt(b.roomNumber) || 0;
      return roomNumA - roomNumB;
    });
    
    // Extract unique room types
    const roomTypeSet = new Set(this.rooms.map(r => r.roomType));
    this.roomTypes = Array.from(roomTypeSet).sort();
    
    // Apply filters
    this.applyFilters();
  }

  applyFilters() {
    this.filteredRooms = this.rooms.filter(room => {
      const typeMatch = !this.selectedRoomType || room.roomType === this.selectedRoomType;
      return typeMatch;
    });
  }

  onDateChange() {
    this.loadRooms();
  }

  onRoomTypeChange() {
    this.applyFilters();
  }

  clearFilters() {
    this.selectedDate = '';
    this.selectedRoomType = '';
    this.loadRooms();
  }

  toggleFilters() {
    this.showFilters = !this.showFilters;
  }

  normalizeRoomImages(room: any): string[] {
    const rawImages = Array.isArray(room.images) ? room.images :
                      (room.images ? [room.images] : []);

    const imageCandidates = rawImages.concat([
      room.imageUrl,
      room.image,
      room.thumbnail,
      room.photo
    ]);

    return imageCandidates
      .filter((image: any) => typeof image === 'string' && image.trim().length > 0)
      .map((image: string) => image.trim())
      .filter((image: string, index: number, array: string[]) => array.indexOf(image) === index);
  }

  getRoomImage(room: any): string {
    const normalizedImages = this.normalizeRoomImages(room);
    const roomKey = room.id || room.roomNumber || room.roomType;
    const preferredImage = normalizedImages[0];

    if (preferredImage && !this.failedImages[roomKey]) {
      return preferredImage;
    }

    return this.getFallbackImage(room);
  }

  onRoomImageError(room: any) {
    const roomKey = room.id || room.roomNumber || room.roomType;
    this.failedImages[roomKey] = true;
    room.imageUrl = this.getFallbackImage(room);
  }

  getFallbackImage(room: any): string {
    const fallbackImages = {
      'single': 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800&h=600&fit=crop',
      'double': 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=800&h=600&fit=crop',
      'suite': 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800&h=600&fit=crop',
      'deluxe': 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?w=800&h=600&fit=crop',
      'penthouse': 'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=800&h=600&fit=crop',
      'presidential': 'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=800&h=600&fit=crop'
    };

    const roomType = (room.roomType || room.type || '').toLowerCase();
    return fallbackImages[roomType] || 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=800&h=600&fit=crop';
  }

  getRoomTypeClass(type: string): string {
    const classes = {
      'single': 'badge-info',
      'double': 'badge-primary',
      'suite': 'badge-success',
      'deluxe': 'badge-warning',
      'presidential': 'badge-danger'
    };
    return classes[type] || 'badge-secondary';
  }

  getStatusClass(status: string): string {
    const classes = {
      'available': 'badge-success',
      'occupied': 'badge-danger',
      'maintenance': 'badge-secondary',
      'reserved': 'badge-warning'
    };
    return classes[status] || 'badge-secondary';
  }
}

// Made with Bob
