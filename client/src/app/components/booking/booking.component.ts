import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, AbstractControl, ValidatorFn } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { BookingService } from '../../services/booking.service';
import { RoomService } from '../../services/room.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-booking',
  templateUrl: './booking.component.html',
  styleUrls: ['./booking.component.css']
})
export class BookingComponent implements OnInit {
  bookingForm: FormGroup;
  loading = false;
  submitted = false;
  error = '';
  success = '';
  roomId: string;
  room: any;

  today = new Date().toISOString().split('T')[0];
  isLoggedIn = false;

  constructor(
    private formBuilder: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private bookingService: BookingService,
    private roomService: RoomService,
    private authService: AuthService
  ) { }

  ngOnInit() {
    this.roomId = this.route.snapshot.params['id'];
    this.isLoggedIn = this.authService.isLoggedIn();

    this.bookingForm = this.formBuilder.group({
      checkInDate: ['', [Validators.required, this.minDateValidator(this.today)]],
      checkOutDate: ['', Validators.required],
      numberOfGuests: [1, [Validators.required, Validators.min(1)]],
      guestName: ['', Validators.required],
      guestEmail: ['', [Validators.required, Validators.email]],
      guestPhone: ['', Validators.required],
      gender: ['', Validators.required],
      proofDetail: ['', Validators.required],
      password: [''],
      specialRequests: ['']
    });

    if (!this.isLoggedIn) {
      this.f.password.setValidators([Validators.required, Validators.minLength(6)]);
      this.f.password.updateValueAndValidity();
    }

    this.prefillBookingContext();

    if (this.roomId) {
      this.loadRoom();
    }
  }

  loadRoom() {
    this.roomService.getRoom(this.roomId)
      .subscribe(
        data => {
          this.room = data.data;
        },
        error => {
          this.error = 'Failed to load room details';
        }
      );
  }

  get f() { return this.bookingForm.controls; }

  minDateValidator(minDate: string): ValidatorFn {
    return (control: AbstractControl) => {
      if (!control.value) {
        return null;
      }

      return control.value < minDate ? { minDate: true } : null;
    };
  }

  prefillBookingContext() {
    this.authService.getBookingContext()
      .subscribe(
        response => {
          const user = response && response.data;
          if (!user) {
            return;
          }

          this.bookingForm.patchValue({
            guestName: user.name || '',
            guestEmail: user.email || '',
            guestPhone: user.phone || '',
            gender: user.gender || '',
            proofDetail: user.proofDetail || ''
          });

          this.f.guestEmail.disable();
        },
        () => {}
      );
  }

  onSubmit() {
    this.submitted = true;
    this.error = '';
    this.success = '';

    if (this.bookingForm.invalid) {
      return;
    }

    this.loading = true;
    const formValue = this.bookingForm.getRawValue();
    const bookingData = {
      roomId: this.roomId,
      checkInDate: formValue.checkInDate,
      checkOutDate: formValue.checkOutDate,
      numberOfGuests: formValue.numberOfGuests,
      specialRequests: formValue.specialRequests,
      paymentMethod: 'cash' as 'cash',
      gender: formValue.gender,
      proofDetail: formValue.proofDetail,
      password: formValue.password,
      guestDetails: {
        name: formValue.guestName,
        email: formValue.guestEmail,
        phone: formValue.guestPhone
      }
    };

    this.bookingService.createBooking(bookingData)
      .subscribe(
        data => {
          this.loading = false;
          this.success = data.accountCreated
            ? 'Booking confirmed successfully. Your account was also created. You can now login with your email and password.'
            : 'Booking confirmed successfully. Payment can be completed after reaching the hotel.';
          this.submitted = false;

          setTimeout(() => {
            this.router.navigate([this.isLoggedIn ? '/dashboard' : '/login']);
          }, 5000);
        },
        error => {
          this.error = (error.error && error.error.message) || 'Booking failed';
          this.loading = false;
        }
      );
  }

  calculateTotal(): number {
    if (!this.room || !this.f.checkInDate.value || !this.f.checkOutDate.value) {
      return 0;
    }
    
    const checkIn = new Date(this.f.checkInDate.value);
    const checkOut = new Date(this.f.checkOutDate.value);
    const days = Math.ceil((checkOut.getTime() - checkIn.getTime()) / (1000 * 3600 * 24));
    
    return days > 0 ? days * this.room.price : 0;
  }
}

// Made with Bob
