import { Component, OnInit } from '@angular/core';
import { BookingService } from '../../services/booking.service';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-reports',
  templateUrl: './reports.component.html',
  styleUrls: ['./reports.component.css']
})
export class ReportsComponent implements OnInit {
  currentUser: any;
  selectedMonth: string = '';
  selectedYear: string = '';
  monthlyBookings: any[] = [];
  loading = false;
  
  months = [
    { value: '01', name: 'January' },
    { value: '02', name: 'February' },
    { value: '03', name: 'March' },
    { value: '04', name: 'April' },
    { value: '05', name: 'May' },
    { value: '06', name: 'June' },
    { value: '07', name: 'July' },
    { value: '08', name: 'August' },
    { value: '09', name: 'September' },
    { value: '10', name: 'October' },
    { value: '11', name: 'November' },
    { value: '12', name: 'December' }
  ];
  
  years: string[] = [];

  constructor(
    private bookingService: BookingService,
    private authService: AuthService,
    private router: Router
  ) {
    // Generate years (current year and 2 years back)
    const currentYear = new Date().getFullYear();
    for (let i = 0; i <= 2; i++) {
      this.years.push((currentYear - i).toString());
    }
    
    // Set default to current month and year
    const now = new Date();
    this.selectedMonth = String(now.getMonth() + 1).padStart(2, '0');
    this.selectedYear = currentYear.toString();
  }

  ngOnInit() {
    const authResponse = this.authService.currentUserValue;
    this.currentUser = authResponse ? authResponse.user : null;
    
    // Check if user is manager or admin
    if (!this.currentUser || (this.currentUser.role !== 'manager' && this.currentUser.role !== 'admin')) {
      alert('Access denied. Only managers and admins can view reports.');
      this.router.navigate(['/dashboard']);
      return;
    }
    
    // Load current month's data
    this.loadMonthlyReport();
  }

  loadMonthlyReport() {
    if (!this.selectedMonth || !this.selectedYear) {
      alert('Please select both month and year');
      return;
    }
    
    this.loading = true;
    this.bookingService.getBookings()
      .subscribe(
        response => {
          const allBookings = response.data || [];
          
          // Filter bookings for the selected month
          this.monthlyBookings = allBookings
            .filter((booking: any) => {
              const checkInDate = new Date(booking.checkInDate);
              const bookingMonth = String(checkInDate.getMonth() + 1).padStart(2, '0');
              const bookingYear = checkInDate.getFullYear().toString();
              
              return bookingMonth === this.selectedMonth && bookingYear === this.selectedYear;
            })
            .map((booking: any) => ({
              id: booking.id,
              roomNumber: booking.room && booking.room.roomNumber ? booking.room.roomNumber : 'N/A',
              roomType: booking.room && booking.room.roomType ? booking.room.roomType : 'N/A',
              guest: booking.user && booking.user.name ? booking.user.name :
                     (booking.guestDetails && booking.guestDetails.name ? booking.guestDetails.name : 'N/A'),
              guestEmail: booking.user && booking.user.email ? booking.user.email :
                         (booking.guestDetails && booking.guestDetails.email ? booking.guestDetails.email : ''),
              guestPhone: booking.user && booking.user.phone ? booking.user.phone :
                         (booking.guestDetails && booking.guestDetails.phone ? booking.guestDetails.phone : ''),
              guestAadhaar: booking.user && booking.user.proofDetail ? booking.user.proofDetail :
                           (booking.guestDetails && booking.guestDetails.proofDetail ? booking.guestDetails.proofDetail : 'N/A'),
              checkIn: booking.checkInDate,
              checkOut: booking.checkOutDate,
              status: booking.status,
              totalPrice: booking.totalPrice,
              paidAmount: booking.paidAmount || 0,
              paymentStatus: booking.paymentStatus
            }))
            .sort((a: any, b: any) => {
              // Sort by date (ascending), then by room number (ascending)
              const dateA = new Date(a.checkIn).getTime();
              const dateB = new Date(b.checkIn).getTime();
              
              if (dateA !== dateB) {
                return dateA - dateB;
              }
              
              // If dates are same, sort by room number
              const roomA = parseInt(a.roomNumber) || 0;
              const roomB = parseInt(b.roomNumber) || 0;
              return roomA - roomB;
            });
          
          this.loading = false;
        },
        error => {
          console.error('Failed to load bookings', error);
          this.loading = false;
          alert('Failed to load monthly report');
        }
      );
  }

  getTotalRevenue(): number {
    return this.monthlyBookings.reduce((sum, booking) => sum + (booking.paidAmount || 0), 0);
  }

  getTotalBookings(): number {
    return this.monthlyBookings.length;
  }

  getCompletedBookings(): number {
    return this.monthlyBookings.filter(b => b.status === 'checked-out').length;
  }

  getActiveBookings(): number {
    return this.monthlyBookings.filter(b => b.status === 'checked-in' || b.status === 'confirmed').length;
  }

  exportToCSV() {
    if (this.monthlyBookings.length === 0) {
      alert('No data to export');
      return;
    }

    const headers = ['Room Number', 'Room Type', 'Guest Name', 'Email', 'Phone', 'Aadhaar', 'Check-In', 'Check-Out', 'Status', 'Total Price', 'Paid Amount', 'Payment Status'];
    const rows = this.monthlyBookings.map(b => [
      b.roomNumber,
      b.roomType,
      b.guest,
      b.guestEmail,
      b.guestPhone,
      b.guestAadhaar,
      new Date(b.checkIn).toLocaleDateString(),
      new Date(b.checkOut).toLocaleDateString(),
      b.status,
      b.totalPrice,
      b.paidAmount,
      b.paymentStatus
    ]);

    let csvContent = headers.join(',') + '\n';
    rows.forEach(row => {
      csvContent += row.map(cell => `"${cell}"`).join(',') + '\n';
    });

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bookings_${this.selectedYear}_${this.selectedMonth}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  }

  goBack() {
    this.router.navigate(['/dashboard']);
  }
}

// Made with Bob