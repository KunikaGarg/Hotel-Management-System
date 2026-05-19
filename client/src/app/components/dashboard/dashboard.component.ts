import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';
import { BookingService } from '../../services/booking.service';
import { RoomService } from '../../services/room.service';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit {
  currentUser: any;
  userRole: string = 'guest';
  
  // Staff data
  assignedRooms = [
    { roomNumber: '101', status: 'Needs Cleaning', priority: 'High', lastCleaned: '2 hours ago', guest: 'John Doe' },
    { roomNumber: '205', status: 'In Progress', priority: 'Medium', lastCleaned: '30 mins ago', guest: 'Jane Smith' },
    { roomNumber: '310', status: 'Completed', priority: 'Low', lastCleaned: 'Just now', guest: 'Bob Johnson' },
    { roomNumber: '402', status: 'Needs Cleaning', priority: 'High', lastCleaned: '3 hours ago', guest: 'Alice Brown' }
  ];

  // Manager data
  allStaff: any[] = [];
  staffLoading = false;

  occupiedRooms: any[] = [];
  occupiedRoomsLoading = false;

  reservedRooms: any[] = [];
  reservedRoomsLoading = false;

  availableRooms: any[] = [];
  availableRoomsLoading = false;

  otherRooms: any[] = [];
  otherRoomsLoading = false;

  // Guest data
  guestBookings: any[] = [];
  bookingsLoading = false;
  bookingsError = '';
  
  // Help request data
  helpRequests: any[] = [];
  helpRequestsLoading = false;
  assignedHelpRequests: any[] = [];
  showHelpModal = false;
  selectedBookingForHelp: any = null;
  helpDescription = '';
  helpSubmitting = false;
  
  // Manager help request management
  showAssignModal = false;
  selectedHelpRequest: any = null;
  assignNotes = '';
  selectedStaffId = '';

  constructor(
    private authService: AuthService,
    private router: Router,
    private bookingService: BookingService,
    private roomService: RoomService
  ) { }

  ngOnInit() {
    const authResponse = this.authService.currentUserValue;
    this.currentUser = authResponse ? authResponse.user : null;

    if (this.currentUser) {
      this.userRole = this.currentUser.role || 'guest';
    }

    if (this.userRole === 'guest') {
      this.loadGuestBookings();
    } else if (this.userRole === 'manager' || this.userRole === 'admin') {
      this.loadHelpRequests();
      this.loadAllStaff();
      this.loadOccupiedRooms();
      this.loadReservedRooms();
      this.loadAvailableRooms();
      this.loadOtherRooms();
    } else if (this.userRole === 'staff') {
      this.loadAssignedHelpRequests();
    }
  }

  loadAvailableRooms() {
    this.availableRoomsLoading = true;
    this.roomService.getRooms()
      .subscribe(
        response => {
          // Show all rooms that are available
          this.availableRooms = (response.data || []).filter((room: any) =>
            room.status === 'available'
          );
          this.availableRoomsLoading = false;
        },
        error => {
          console.error('Failed to load available rooms', error);
          this.availableRoomsLoading = false;
        }
      );
  }

  loadOtherRooms() {
    this.otherRoomsLoading = true;
    this.roomService.getRooms()
      .subscribe(
        response => {
          const allRooms = response.data || [];
          
          // Get all bookings to determine which rooms are reserved/occupied
          this.bookingService.getBookings()
            .subscribe(
              bookingResponse => {
                const bookings = bookingResponse.data || [];
                
                // Get room IDs that are reserved or occupied
                const reservedRoomIds = bookings
                  .filter((b: any) => b.status === 'confirmed')
                  .map((b: any) => b.roomId);
                
                const occupiedRoomIds = bookings
                  .filter((b: any) => b.status === 'checked-in')
                  .map((b: any) => b.roomId);
                
                // Filter rooms that are not available, reserved, or occupied
                this.otherRooms = allRooms.filter((room: any) =>
                  room.status !== 'available' &&
                  !reservedRoomIds.includes(room.id) &&
                  !occupiedRoomIds.includes(room.id)
                );
                
                this.otherRoomsLoading = false;
              },
              error => {
                console.error('Failed to load bookings for other rooms', error);
                this.otherRoomsLoading = false;
              }
            );
        },
        error => {
          console.error('Failed to load other rooms', error);
          this.otherRoomsLoading = false;
        }
      );
  }

  loadAllStaff() {
    this.staffLoading = true;
    this.authService.getUsers()
      .subscribe(
        response => {
          // Filter to only show staff members
          this.allStaff = (response.data || []).filter((user: any) =>
            user.role === 'staff' || user.role === 'manager'
          );
          this.staffLoading = false;
        },
        error => {
          console.error('Failed to load staff', error);
          this.staffLoading = false;
        }
      );
  }

  loadReservedRooms() {
    this.reservedRoomsLoading = true;
    this.bookingService.getBookings()
      .subscribe(
        response => {
          // Filter for confirmed bookings (reserved but not checked in yet)
          this.reservedRooms = (response.data || []).filter((booking: any) =>
            booking.status === 'confirmed'
          ).map((booking: any) => ({
            id: booking.id,
            roomNumber: booking.room && booking.room.roomNumber ? booking.room.roomNumber : 'N/A',
            guest: booking.user && booking.user.name ? booking.user.name :
                   (booking.guestDetails && booking.guestDetails.name ? booking.guestDetails.name : 'N/A'),
            guestEmail: booking.user && booking.user.email ? booking.user.email :
                       (booking.guestDetails && booking.guestDetails.email ? booking.guestDetails.email : ''),
            checkIn: booking.checkInDate,
            checkOut: booking.checkOutDate,
            status: booking.status,
            payment: booking.paymentStatus
          }));
          this.reservedRoomsLoading = false;
        },
        error => {
          console.error('Failed to load reserved rooms', error);
          this.reservedRoomsLoading = false;
        }
      );
  }

  loadOccupiedRooms() {
    this.occupiedRoomsLoading = true;
    // Load all rooms first, then filter by non-available status
    this.roomService.getRooms()
      .subscribe(
        response => {
          const allRooms = response.data || [];
          // Only get rooms that are actually occupied (checked-in bookings)
          // Don't rely on room status field
          
          // Now get bookings for these rooms
          this.bookingService.getBookings()
            .subscribe(
              bookingResponse => {
                const bookings = bookingResponse.data || [];
                
                // Filter for checked-in bookings only (actually occupied)
                this.occupiedRooms = bookings
                  .filter((booking: any) => booking.status === 'checked-in')
                  .map((booking: any) => ({
                    id: booking.id,
                    roomNumber: booking.room && booking.room.roomNumber ? booking.room.roomNumber : 'N/A',
                    guest: booking.user && booking.user.name ? booking.user.name :
                           (booking.guestDetails && booking.guestDetails.name ? booking.guestDetails.name : 'N/A'),
                    guestEmail: booking.user && booking.user.email ? booking.user.email :
                               (booking.guestDetails && booking.guestDetails.email ? booking.guestDetails.email : ''),
                    checkIn: booking.checkInDate,
                    checkOut: booking.checkOutDate,
                    status: booking.status,
                    payment: booking.paymentStatus
                  }));
                
                this.occupiedRoomsLoading = false;
              },
              error => {
                console.error('Failed to load bookings', error);
                this.occupiedRoomsLoading = false;
              }
            );
        },
        error => {
          console.error('Failed to load rooms', error);
          this.occupiedRoomsLoading = false;
        }
      );
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  loadGuestBookings() {
    this.bookingsLoading = true;
    this.bookingsError = '';

    this.bookingService.getBookings()
      .subscribe(
        response => {
          this.guestBookings = (response.data || []).map((booking: any) => ({
            id: booking.id,
            roomNumber: booking.room && booking.room.roomNumber ? booking.room.roomNumber : booking.roomId,
            roomType: booking.room && booking.room.roomType ? booking.room.roomType : '',
            checkIn: booking.checkInDate,
            checkOut: booking.checkOutDate,
            status: booking.status,
            total: booking.totalPrice,
            paymentStatus: booking.paymentStatus,
            staffAssigned: booking.staffAssigned || 'Will be assigned soon',
            helpContact: booking.helpContact || 'Front desk support',
            canViewStaffDetails: this.canViewStaffDetails(booking.checkInDate, booking.status)
          }));
          this.bookingsLoading = false;
        },
        error => {
          this.bookingsError = (error.error && error.error.message) || 'Failed to load bookings';
          this.bookingsLoading = false;
        }
      );
  }

  canViewStaffDetails(checkInDate: string, status: string): boolean {
    const today = new Date();
    const checkIn = new Date(checkInDate);

    today.setHours(0, 0, 0, 0);
    checkIn.setHours(0, 0, 0, 0);

    return checkIn <= today || status === 'checked-in' || status === 'checked-out';
  }

  markAsClean(roomNumber: string) {
    const room = this.assignedRooms.find(r => r.roomNumber === roomNumber);
    if (room) {
      room.status = 'Completed';
      room.lastCleaned = 'Just now';
    }
  }

  getNeedsCleaningCount(): number {
    return this.assignedRooms.filter(r => r.status === 'Needs Cleaning').length;
  }

  getInProgressCount(): number {
    return this.assignedRooms.filter(r => r.status === 'In Progress').length;
  }

  getCompletedCount(): number {
    return this.assignedRooms.filter(r => r.status === 'Completed').length;
  }

  getStatusClass(status: string): string {
    switch(status.toLowerCase()) {
      case 'needs cleaning': return 'badge-danger';
      case 'in progress': return 'badge-warning';
      case 'completed': return 'badge-success';
      case 'occupied': return 'badge-info';
      case 'checking out': return 'badge-warning';
      case 'ready': return 'badge-success';
      case 'maintenance': return 'badge-secondary';
      case 'confirmed': return 'badge-success';
      case 'pending': return 'badge-warning';
      default: return 'badge-secondary';
    }
  }

  getPriorityClass(priority: string): string {
    switch(priority.toLowerCase()) {
      case 'high': return 'text-danger';
      case 'medium': return 'text-warning';
      case 'low': return 'text-success';
      default: return 'text-secondary';
    }
  }

  // Help Request Methods
  openHelpModal(booking: any) {
    this.selectedBookingForHelp = booking;
    this.helpDescription = '';
    this.showHelpModal = true;
  }

  closeHelpModal() {
    this.showHelpModal = false;
    this.selectedBookingForHelp = null;
    this.helpDescription = '';
  }

  submitHelp() {
    if (!this.helpDescription.trim()) {
      alert('Please enter a description of the help you need');
      return;
    }

    this.helpSubmitting = true;
    this.bookingService.submitHelpRequest(this.selectedBookingForHelp.id, this.helpDescription)
      .subscribe(
        response => {
          this.helpSubmitting = false;
          alert('Help request submitted successfully! Our staff will assist you soon.');
          this.closeHelpModal();
          this.loadGuestBookings();
        },
        error => {
          this.helpSubmitting = false;
          alert((error.error && error.error.message) || 'Failed to submit help request');
        }
      );
  }

  loadHelpRequests() {
    this.helpRequestsLoading = true;
    this.bookingService.getHelpRequests()
      .subscribe(
        response => {
          this.helpRequests = response.data || [];
          this.helpRequestsLoading = false;
        },
        error => {
          console.error('Failed to load help requests', error);
          this.helpRequestsLoading = false;
        }
      );
  }

  loadAssignedHelpRequests() {
    this.bookingService.getAssignedHelpRequests()
      .subscribe(
        response => {
          this.assignedHelpRequests = response.data || [];
        },
        error => {
          console.error('Failed to load assigned help requests', error);
        }
      );
  }

  openAssignModal(helpRequest: any) {
    this.selectedHelpRequest = helpRequest;
    this.assignNotes = '';
    this.selectedStaffId = '';
    this.showAssignModal = true;
  }

  closeAssignModal() {
    this.showAssignModal = false;
    this.selectedHelpRequest = null;
    this.assignNotes = '';
    this.selectedStaffId = '';
  }

  assignToStaff() {
    if (!this.selectedStaffId) {
      alert('Please select a staff member');
      return;
    }

    this.bookingService.assignHelpRequest(
      this.selectedHelpRequest.id,
      this.selectedStaffId,
      this.assignNotes
    ).subscribe(
      response => {
        alert('Help request assigned successfully!');
        this.closeAssignModal();
        this.loadHelpRequests();
      },
      error => {
        alert((error.error && error.error.message) || 'Failed to assign help request');
      }
    );
  }

  markHelpAsResolved(bookingId: string) {
    if (!confirm('Are you sure you want to mark this help request as resolved?')) {
      return;
    }

    this.bookingService.resolveHelpRequest(bookingId)
      .subscribe(
        response => {
          alert('Help request marked as resolved!');
          if (this.userRole === 'staff') {
            this.loadAssignedHelpRequests();
          } else {
            this.loadHelpRequests();
          }
        },
        error => {
          alert((error.error && error.error.message) || 'Failed to resolve help request');
        }
      );
  }

  canRequestHelp(booking: any): boolean {
    return ['confirmed', 'checked-in'].includes(booking.status) &&
           (!booking.helpRequest || booking.helpRequest.status === 'none' || booking.helpRequest.status === 'resolved');
  }

  getHelpStatusBadge(status: string): string {
    switch(status) {
      case 'pending': return 'badge-warning';
      case 'assigned': return 'badge-info';
      case 'resolved': return 'badge-success';
      default: return 'badge-secondary';
    }
  }

  showBookingDetailsModal = false;
  selectedBooking: any = null;

  viewBookingDetails(bookingId: string) {
    console.log('Attempting to view booking details for ID:', bookingId);
    
    if (!bookingId) {
      alert('Error: Booking ID is missing');
      return;
    }
    
    this.bookingService.getBooking(bookingId)
      .subscribe(
        response => {
          console.log('Booking details loaded:', response);
          this.selectedBooking = response.data;
          this.showBookingDetailsModal = true;
        },
        error => {
          console.error('Error loading booking details:', error);
          const errorMessage = error.error && error.error.message
            ? error.error.message
            : 'Failed to load booking details';
          alert(`Error: ${errorMessage}\n\nBooking ID: ${bookingId}`);
        }
      );
  }

  closeBookingDetailsModal() {
    this.showBookingDetailsModal = false;
    this.selectedBooking = null;
  }

  checkoutBooking(booking: any) {
    if (!confirm(`Check out ${booking.guest} from Room ${booking.roomNumber}?`)) {
      return;
    }

    this.bookingService.checkOut(booking.id)
      .subscribe(
        response => {
          alert('Guest checked out successfully!');
          this.loadOccupiedRooms();
        },
        error => {
          alert((error.error && error.error.message) || 'Failed to check out guest');
        }
      );
  }

  checkinBooking(booking: any) {
    if (!confirm(`Check in ${booking.guest} to Room ${booking.roomNumber}?`)) {
      return;
    }

    this.bookingService.checkIn(booking.id)
      .subscribe(
        response => {
          alert('Guest checked in successfully!');
          this.loadOccupiedRooms();
          this.loadReservedRooms();
        },
        error => {
          alert((error.error && error.error.message) || 'Failed to check in guest');
        }
      );
  }

  markPaymentAsPaid(booking: any) {
    if (!confirm(`Mark payment as paid for ${booking.guest} (Room ${booking.roomNumber})?`)) {
      return;
    }

    this.bookingService.markAsPaid(booking.id)
      .subscribe(
        response => {
          alert('Payment marked as paid successfully!');
          this.loadOccupiedRooms();
          this.loadReservedRooms();
        },
        error => {
          alert((error.error && error.error.message) || 'Failed to mark payment as paid');
        }
      );
  }

  showRoomDetailsModal = false;
  selectedRoom: any = null;

  viewRoomDetails(roomId: string) {
    this.roomService.getRoom(roomId)
      .subscribe(
        response => {
          this.selectedRoom = response.data;
          this.showRoomDetailsModal = true;
        },
        error => {
          alert('Failed to load room details');
        }
      );
  }

  closeRoomDetailsModal() {
    this.showRoomDetailsModal = false;
    this.selectedRoom = null;
  }

  showEditRoomModal = false;
  selectedRoomForEdit: any = null;

  editRoom(roomId: string) {
    this.roomService.getRoom(roomId)
      .subscribe(
        response => {
          this.selectedRoomForEdit = { ...response.data };
          this.showEditRoomModal = true;
        },
        error => {
          alert('Failed to load room details for editing');
        }
      );
  }

  closeEditRoomModal() {
    this.showEditRoomModal = false;
    this.selectedRoomForEdit = null;
  }

  saveRoomChanges() {
    if (!this.selectedRoomForEdit) {
      return;
    }

    // Here you would call the room service to update the room
    // For now, just show a success message
    alert('Room update functionality would save changes here. API endpoint needed: PUT /api/rooms/:id');
    this.closeEditRoomModal();
    this.loadAvailableRooms();
  }
}

// Made with Bob
