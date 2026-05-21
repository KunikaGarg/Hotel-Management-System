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
  
  // Staff data - real cleaning assignments
  assignedRooms: any[] = [];
  cleaningLoading = false;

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

  // Staff management
  showCreateStaffModal = false;
  newStaff: any = {
    name: '',
    email: '',
    password: '',
    role: 'staff',
    phone: '',
    gender: ''
  };
  creatingStaff = false;
  cleaningUpGuests = false;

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
      this.loadRoomsForCleaning();
    }
  }

  loadAvailableRooms() {
    this.availableRoomsLoading = true;
    this.roomService.getRooms()
      .subscribe(
        response => {
          // Show all rooms that are available, sorted by room number (ascending)
          this.availableRooms = (response.data || [])
            .filter((room: any) => room.status === 'available')
            .sort((a: any, b: any) => {
              const numA = parseInt(a.roomNumber) || 0;
              const numB = parseInt(b.roomNumber) || 0;
              return numA - numB;
            });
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
                // Sort by checkout date (ascending)
                this.occupiedRooms = bookings
                  .filter((booking: any) => booking.status === 'checked-in')
                  .map((booking: any) => ({
                    id: booking.id,
                    roomId: booking.roomId,
                    roomNumber: booking.room && booking.room.roomNumber ? booking.room.roomNumber : 'N/A',
                    guest: booking.user && booking.user.name ? booking.user.name :
                           (booking.guestDetails && booking.guestDetails.name ? booking.guestDetails.name : 'N/A'),
                    guestEmail: booking.user && booking.user.email ? booking.user.email :
                               (booking.guestDetails && booking.guestDetails.email ? booking.guestDetails.email : ''),
                    checkIn: booking.checkInDate,
                    checkOut: booking.checkOutDate,
                    originalCheckOut: booking.originalCheckOutDate || booking.checkOutDate,
                    status: booking.status,
                    payment: booking.paymentStatus,
                    totalPrice: booking.totalPrice,
                    originalPrice: booking.originalPrice || booking.totalPrice,
                    paidAmount: booking.paidAmount || 0
                  }))
                  .sort((a: any, b: any) => {
                    const dateA = new Date(a.checkOut).getTime();
                    const dateB = new Date(b.checkOut).getTime();
                    return dateA - dateB; // Ascending order
                  });
                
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
            helpRequest: booking.helpRequest || null,  // Single help request (backward compatibility)
            helpRequests: booking.helpRequests || [],  // Array of all help requests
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
  selectedRoomBooking: any = null;

  viewRoomDetails(roomId: string) {
    this.roomService.getRoom(roomId)
      .subscribe(
        response => {
          this.selectedRoom = response.data;
          
          // If room is reserved or occupied, fetch booking details
          if (this.selectedRoom.status === 'reserved' || this.selectedRoom.status === 'occupied') {
            this.bookingService.getBookings().subscribe(
              bookingResponse => {
                const bookings = bookingResponse.data || [];
                // Find the active booking for this room
                this.selectedRoomBooking = bookings.find((booking: any) =>
                  booking.roomId === roomId &&
                  (booking.status === 'confirmed' || booking.status === 'checked-in')
                );
                this.showRoomDetailsModal = true;
              },
              error => {
                console.error('Failed to load booking details', error);
                this.showRoomDetailsModal = true;
              }
            );
          } else {
            this.selectedRoomBooking = null;
            this.showRoomDetailsModal = true;
          }
        },
        error => {
          alert('Failed to load room details');
        }
      );
  }

  closeRoomDetailsModal() {
    this.showRoomDetailsModal = false;
    this.selectedRoom = null;
    this.selectedRoomBooking = null;
  }

  showEditRoomModal = false;
  selectedRoomForEdit: any = null;
  previousRoomStatus: string = '';
  
  // Booking creation modal
  showCreateBookingModal = false;
  newBooking: any = {
    guestName: '',
    guestEmail: '',
    guestPhone: '',
    guestAadhaar: '',
    checkInDate: '',
    checkOutDate: '',
    numberOfGuests: 1
  };

  // Edit checkout date modal
  showEditCheckoutModal = false;
  selectedBookingForEdit: any = null;
  newCheckoutDate: string = '';
  editingCheckout = false;

  editRoom(roomId: string) {
    this.roomService.getRoom(roomId)
      .subscribe(
        response => {
          this.selectedRoomForEdit = { ...response.data };
          this.previousRoomStatus = this.selectedRoomForEdit.status;
          this.showEditRoomModal = true;
        },
        error => {
          alert('Failed to load room details for editing');
        }
      );
  }

  onStatusChange(newStatus: string) {
    // If status changed to "reserved" or "occupied", show booking creation modal
    if ((newStatus === 'reserved' || newStatus === 'occupied') &&
        this.previousRoomStatus !== 'reserved' &&
        this.previousRoomStatus !== 'occupied') {
      // Close edit modal and open booking modal
      this.showEditRoomModal = false;
      this.showCreateBookingModal = true;
      
      // Set default dates (today and tomorrow)
      const today = new Date();
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);
      
      this.newBooking = {
        roomId: this.selectedRoomForEdit.id,
        roomNumber: this.selectedRoomForEdit.roomNumber,
        guestName: '',
        guestEmail: '',
        guestPhone: '',
        guestAadhaar: '',
        checkInDate: today.toISOString().split('T')[0],
        checkOutDate: tomorrow.toISOString().split('T')[0],
        numberOfGuests: 1,
        statusToSet: newStatus // Store which status was selected
      };
    }
  }

  closeCreateBookingModal() {
    this.showCreateBookingModal = false;
    // Revert status back if booking creation is cancelled
    if (this.selectedRoomForEdit) {
      this.selectedRoomForEdit.status = this.previousRoomStatus;
      this.showEditRoomModal = true;
    }
  }

  createBookingWithGuest() {
    // Validate form
    if (!this.newBooking.guestName || !this.newBooking.guestEmail ||
        !this.newBooking.guestPhone || !this.newBooking.guestAadhaar ||
        !this.newBooking.checkInDate || !this.newBooking.checkOutDate) {
      alert('Please fill in all required fields including Aadhaar number');
      return;
    }

    const statusToSet = this.newBooking.statusToSet || 'reserved';
    const actionText = statusToSet === 'occupied' ? 'create and check in' : 'create booking for';
    
    if (confirm(`${actionText} ${this.newBooking.guestName}? Password will be set to the guest's name.`)) {
      // Call backend API to create user + booking
      const bookingData = {
        roomId: this.newBooking.roomId,
        guestName: this.newBooking.guestName,
        guestEmail: this.newBooking.guestEmail,
        guestPhone: this.newBooking.guestPhone,
        guestAadhaar: this.newBooking.guestAadhaar,
        checkInDate: this.newBooking.checkInDate,
        checkOutDate: this.newBooking.checkOutDate,
        numberOfGuests: this.newBooking.numberOfGuests
      };

      this.bookingService.createBookingWithGuest(bookingData).subscribe(
        response => {
          if (response.success) {
            const bookingId = response.data.id;
            
            // If status is "occupied", automatically check in the guest
            if (statusToSet === 'occupied') {
              this.bookingService.checkIn(bookingId).subscribe(
                checkInResponse => {
                  const message = response.newUserCreated
                    ? 'Booking created and guest checked in successfully! A new user account has been created and login credentials have been sent to ' + this.newBooking.guestEmail
                    : 'Booking created and guest checked in successfully!';
                  alert(message);
                  this.showCreateBookingModal = false;
                  this.selectedRoomForEdit = null;
                  this.loadOccupiedRooms();
                  this.loadReservedRooms();
                  this.loadAvailableRooms();
                  this.loadOtherRooms();
                },
                checkInError => {
                  alert('Booking created but failed to check in guest. Please check in manually.');
                  this.showCreateBookingModal = false;
                  this.selectedRoomForEdit = null;
                  this.loadReservedRooms();
                  this.loadAvailableRooms();
                  this.loadOtherRooms();
                }
              );
            } else {
              // For "reserved" status, just show success message
              const message = response.newUserCreated
                ? 'Booking created successfully! A new user account has been created and login credentials have been sent to ' + this.newBooking.guestEmail
                : 'Booking created successfully for existing user!';
              alert(message);
              this.showCreateBookingModal = false;
              this.selectedRoomForEdit = null;
              this.loadReservedRooms();
              this.loadAvailableRooms();
              this.loadOtherRooms();
            }
          } else {
            alert(response.message || 'Failed to create booking');
          }
        },
        error => {
          const errorMessage = (error.error && error.error.message) || error.message || 'Failed to create booking. Please try again.';
          alert(errorMessage);
          console.error('Error creating booking:', error);
        }
      );
    }
  }

  closeEditRoomModal() {
    this.showEditRoomModal = false;
    this.selectedRoomForEdit = null;
  }

  saveRoomChanges() {
    if (!this.selectedRoomForEdit) {
      return;
    }

    if (confirm('Are you sure you want to save these changes to the room?')) {
      // Only send fields that should be updated, exclude id, createdAt, updatedAt
      const updateData = {
        roomNumber: this.selectedRoomForEdit.roomNumber,
        roomType: this.selectedRoomForEdit.roomType,
        floor: this.selectedRoomForEdit.floor,
        price: this.selectedRoomForEdit.price,
        capacity: this.selectedRoomForEdit.capacity,
        amenities: this.selectedRoomForEdit.amenities,
        status: this.selectedRoomForEdit.status,
        description: this.selectedRoomForEdit.description,
        images: this.selectedRoomForEdit.images,
        bedType: this.selectedRoomForEdit.bedType,
        smokingAllowed: this.selectedRoomForEdit.smokingAllowed,
        petFriendly: this.selectedRoomForEdit.petFriendly
      };

      this.roomService.updateRoom(this.selectedRoomForEdit.id, updateData).subscribe(
        response => {
          if (response.success) {
            alert('Room updated successfully!');
            this.closeEditRoomModal();
            this.loadAvailableRooms();
            this.loadOtherRooms();
          } else {
            alert(response.message || 'Failed to update room. Please try again.');
          }
        },
        error => {
          const errorMessage = (error.error && error.error.message) || error.message || 'Failed to update room. Please try again.';
          alert(errorMessage);
          console.error('Error updating room:', error);
        }
      );
    }
  }

  makeRoomAvailable(roomId: string) {
    if (confirm('Are you sure you want to mark this room as available?')) {
      this.roomService.updateRoom(roomId, { status: 'available' }).subscribe(
        response => {
          if (response.success) {
            alert('Room status updated to available!');
            this.loadAvailableRooms();
            this.loadOtherRooms();
          } else {
            alert(response.message || 'Failed to update room status. Please try again.');
          }
        },
        error => {
          const errorMessage = (error.error && error.error.message) || error.message || 'Failed to update room status. Please try again.';
          alert(errorMessage);
          console.error('Error updating room status:', error);
        }
      );
    }
  }

  openEditCheckoutModal(booking: any) {
    this.selectedBookingForEdit = booking;
    this.newCheckoutDate = booking.checkOut;
    this.showEditCheckoutModal = true;
  }

  closeEditCheckoutModal() {
    this.showEditCheckoutModal = false;
    this.selectedBookingForEdit = null;
    this.newCheckoutDate = '';
  }

  saveNewCheckoutDate() {
    if (!this.newCheckoutDate) {
      alert('Please select a new checkout date');
      return;
    }

    // Validate that new date is after current checkout date
    const currentCheckout = new Date(this.selectedBookingForEdit.checkOut);
    const newCheckout = new Date(this.newCheckoutDate);
    
    console.log('Current checkout:', this.selectedBookingForEdit.checkOut, currentCheckout);
    console.log('New checkout:', this.newCheckoutDate, newCheckout);
    
    if (newCheckout <= currentCheckout) {
      alert('New checkout date must be after the current checkout date');
      return;
    }

    if (confirm(`Extend checkout to ${new Date(this.newCheckoutDate).toLocaleDateString()}? The price will be recalculated.`)) {
      this.editingCheckout = true;
      
      console.log('Sending extend checkout request:', {
        bookingId: this.selectedBookingForEdit.id,
        newCheckOutDate: this.newCheckoutDate
      });
      
      this.bookingService.extendCheckout(this.selectedBookingForEdit.id, this.newCheckoutDate)
        .subscribe(
          response => {
            this.editingCheckout = false;
            console.log('Extend checkout response:', response);
            alert('Checkout date extended successfully!');
            this.closeEditCheckoutModal();
            this.loadOccupiedRooms();
          },
          error => {
            this.editingCheckout = false;
            console.error('Extend checkout error:', error);
            const errorMessage = (error.error && error.error.message) || 'Failed to extend checkout date';
            alert(errorMessage);
          }
        );
    }
  }

  // Load rooms that need cleaning for staff
  loadRoomsForCleaning() {
    this.cleaningLoading = true;
    
    this.bookingService.getBookings()
      .subscribe(
        response => {
          const allBookings = response.data || [];
          const today = new Date();
          today.setHours(0, 0, 0, 0);
          
          // Get checked-in bookings (occupied rooms) and confirmed bookings for today (reserved rooms checking in today)
          const roomsNeedingCleaning = allBookings
            .filter((booking: any) => {
              // Include checked-in bookings (occupied rooms)
              if (booking.status === 'checked-in') {
                return true;
              }
              
              // Include confirmed bookings where check-in date is today (reserved rooms for today)
              if (booking.status === 'confirmed') {
                const checkInDate = new Date(booking.checkInDate);
                checkInDate.setHours(0, 0, 0, 0);
                return checkInDate.getTime() === today.getTime();
              }
              
              return false;
            })
            .map((booking: any) => {
              const roomNumber = booking.room && booking.room.roomNumber ? booking.room.roomNumber : 'N/A';
              const guestName = booking.user && booking.user.name ? booking.user.name :
                               (booking.guestDetails && booking.guestDetails.name ? booking.guestDetails.name : 'N/A');
              
              // Get cleaning status from localStorage (daily tracking)
              const cleaningKey = `cleaning_${booking.roomId}_${today.toISOString().split('T')[0]}`;
              const cleaningStatus = localStorage.getItem(cleaningKey) || 'Needs Cleaning';
              const lastCleanedKey = `lastCleaned_${booking.roomId}_${today.toISOString().split('T')[0]}`;
              const lastCleaned = localStorage.getItem(lastCleanedKey) || 'Not cleaned today';
              
              // Determine priority based on booking status and time
              let priority = 'Medium';
              if (booking.status === 'confirmed') {
                // Reserved rooms checking in today are high priority
                priority = 'High';
              } else if (booking.status === 'checked-in') {
                // Check if checkout is today or tomorrow
                const checkOutDate = new Date(booking.checkOutDate);
                checkOutDate.setHours(0, 0, 0, 0);
                const tomorrow = new Date(today);
                tomorrow.setDate(tomorrow.getDate() + 1);
                
                if (checkOutDate.getTime() === today.getTime()) {
                  priority = 'High'; // Checking out today
                } else if (checkOutDate.getTime() === tomorrow.getTime()) {
                  priority = 'Medium'; // Checking out tomorrow
                } else {
                  priority = 'Low'; // Staying longer
                }
              }
              
              return {
                bookingId: booking.id,
                roomId: booking.roomId,
                roomNumber: roomNumber,
                guest: guestName,
                status: cleaningStatus,
                priority: priority,
                lastCleaned: lastCleaned,
                bookingStatus: booking.status,
                checkOut: booking.checkOutDate
              };
            })
            .sort((a: any, b: any) => {
              // Sort by priority (High > Medium > Low) then by room number
              const priorityOrder: any = { 'High': 1, 'Medium': 2, 'Low': 3 };
              if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
                return priorityOrder[a.priority] - priorityOrder[b.priority];
              }
              return a.roomNumber.localeCompare(b.roomNumber);
            });
          
          this.assignedRooms = roomsNeedingCleaning;
          this.cleaningLoading = false;
        },
        error => {
          console.error('Failed to load rooms for cleaning', error);
          this.cleaningLoading = false;
        }
      );
  }

  markAsClean(roomNumber: string) {
    const room = this.assignedRooms.find(r => r.roomNumber === roomNumber);
    if (!room) return;
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const cleaningKey = `cleaning_${room.roomId}_${today.toISOString().split('T')[0]}`;
    const lastCleanedKey = `lastCleaned_${room.roomId}_${today.toISOString().split('T')[0]}`;
    
    // Update status to Completed
    localStorage.setItem(cleaningKey, 'Completed');
    localStorage.setItem(lastCleanedKey, 'Just now');
    
    // Reload the list
    this.loadRoomsForCleaning();
    
    alert(`Room ${roomNumber} marked as clean!`);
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
    switch(status) {
      case 'Needs Cleaning': return 'badge-danger';
      case 'In Progress': return 'badge-warning';
      case 'Completed': return 'badge-success';
      default: return 'badge-secondary';
    }
  }

  getPriorityClass(priority: string): string {
    switch(priority) {
      case 'High': return 'text-danger';
      case 'Medium': return 'text-warning';
      case 'Low': return 'text-info';
      default: return 'text-secondary';
    }
  }

  autoExtendOverdueBookings() {
    if (confirm('This will automatically extend all overdue bookings by 1 day. Continue?')) {
      this.bookingService.autoExtendOverdue()
        .subscribe(
          response => {
            alert(`Successfully extended ${response.extended || 0} overdue booking(s)`);
            this.loadOccupiedRooms();
          },
          error => {
            alert((error.error && error.error.message) || 'Failed to auto-extend overdue bookings');
          }
        );
    }
  }

  isCheckoutOverdue(checkoutDate: string): boolean {
    const checkout = new Date(checkoutDate);
    const today = new Date();
    checkout.setHours(11, 0, 0, 0); // 11 AM checkout time
    today.setHours(0, 0, 0, 0);
    return today > checkout;
  }

  isCheckoutExtended(originalCheckOut: string, currentCheckOut: string): boolean {
    return originalCheckOut !== currentCheckOut;
  }

  needsPayment(booking: any): boolean {
    const totalPrice = booking.totalPrice || 0;
    const paidAmount = booking.paidAmount || 0;
    return paidAmount < totalPrice;
  }

  getPendingAmount(booking: any): number {
    const totalPrice = booking.totalPrice || 0;
    const paidAmount = booking.paidAmount || 0;
    return Math.max(0, totalPrice - paidAmount);
  }

  // Staff Management Methods
  openCreateStaffModal() {
    this.newStaff = {
      name: '',
      email: '',
      password: '',
      role: 'staff',
      phone: '',
      gender: ''
    };
    this.showCreateStaffModal = true;
  }

  closeCreateStaffModal() {
    this.showCreateStaffModal = false;
  }

  createStaff() {
    // Validate required fields
    if (!this.newStaff.name || !this.newStaff.email || !this.newStaff.password || !this.newStaff.role) {
      alert('Please fill in all required fields (Name, Email, Password, Role)');
      return;
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(this.newStaff.email)) {
      alert('Please enter a valid email address');
      return;
    }

    // Validate password length
    if (this.newStaff.password.length < 6) {
      alert('Password must be at least 6 characters long');
      return;
    }

    this.creatingStaff = true;

    this.authService.createStaff(this.newStaff)
      .subscribe(
        response => {
          this.creatingStaff = false;
          alert('Staff member created successfully!');
          this.closeCreateStaffModal();
          this.loadAllStaff(); // Reload staff list
        },
        error => {
          this.creatingStaff = false;
          alert((error.error && error.error.message) || 'Failed to create staff member');
        }
      );
  }

  deleteStaff(staffId: string, staffName: string) {
    if (!confirm(`Are you sure you want to delete ${staffName}? This action cannot be undone.`)) {
      return;
    }

    this.authService.deleteUser(staffId)
      .subscribe(
        response => {
          alert('Staff member deleted successfully');
          this.loadAllStaff(); // Reload staff list
        },
        error => {
          alert((error.error && error.error.message) || 'Failed to delete staff member');
        }
      );
  }

  cleanupOldGuests() {
    if (!confirm('This will delete all guest accounts that checked out more than 1 month ago. Continue?')) {
      return;
    }

    this.cleaningUpGuests = true;

    this.authService.cleanupOldGuests()
      .subscribe(
        response => {
          this.cleaningUpGuests = false;
          const count = response.deletedCount || 0;
          alert(`Successfully cleaned up ${count} old guest account(s)`);
        },
        error => {
          this.cleaningUpGuests = false;
          alert((error.error && error.error.message) || 'Failed to cleanup old guests');
        }
      );
  }
}

// Made with Bob
