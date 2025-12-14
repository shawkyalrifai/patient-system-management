import { Component, OnInit } from '@angular/core';
import {FormBuilder, FormGroup, Validators} from "@angular/forms";
import {AppointmentStatus} from "../../models/appointment-status";
import {ActivatedRoute, Router} from "@angular/router";
import {AppointmentService} from "../../services/appointment.service";
import {AuthService} from "../../services/auth.service";
import {Appointment} from "../../models/appointment";

@Component({
  selector: 'app-appointment-form',
  templateUrl: './appointment-form.component.html',
  styleUrls: ['./appointment-form.component.css']
})
export class AppointmentFormComponent implements OnInit {
  appointmentForm!: FormGroup;
  isEditMode = false;
  loading = false;
  patientId!: number;
  appointmentId: number | null = null;
  appointmentStatuses = Object.values(AppointmentStatus);

  public AppointmentStatus = AppointmentStatus;

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    public router: Router,
    private appointmentService: AppointmentService,
    private authService: AuthService
  ) {

    if (!this.authService.isAdmin()) {
      alert('You do not have permission to access appointment forms.');
      this.router.navigate(['/patients']);
    }
  }

  ngOnInit(): void {
    const patientIdParam = this.route.parent?.snapshot.paramMap.get('id');

    this.patientId = patientIdParam ? +patientIdParam : 0;

    if (this.patientId === 0) {
      console.error('Patient ID not found in route!');
    }

    const appointmentIdParam = this.route.snapshot.paramMap.get('appointmentId');
    if (appointmentIdParam) {
      this.isEditMode = true;
      this.appointmentId = +appointmentIdParam;
      this.loadAppointment(this.appointmentId);
    }

    this.initForm();
  }

  private initForm(): void {
    this.appointmentForm = this.fb.group({
      appointmentDate: ['', [Validators.required, this.dateInFutureValidator.bind(this)]],
      reason: ['', [Validators.required, Validators.minLength(5)]],
      status: [AppointmentStatus.SCHEDULED, Validators.required],
    });
  }
  private loadAppointment(id: number): void {
    // ...
    this.appointmentService.getAppointmentById(id).subscribe({
      next: (appointment) => {
        this.appointmentForm.patchValue({
          appointmentDate: new Date(appointment.appointmentDate).toISOString().substring(0, 10),
          reason: appointment.reason,
          status: appointment.status,
        });
        this.loading = false;
      },
      // ...
    });
  }
  private dateInFutureValidator(control: { value: string }) {
    if (this.appointmentForm) {
      const status = this.appointmentForm.get('status')?.value;
      const selectedDate = new Date(control.value).getTime();
      const now = new Date().getTime();
      if (status === AppointmentStatus.SCHEDULED && selectedDate <= now) {
        return { dateInFuture: true };
      }
    }
    return null;
  }

  onSubmit(): void {
    if (this.appointmentForm.invalid) {
      this.appointmentForm.markAllAsTouched();
      return;
    }

    this.loading = true;
    const formValue = this.appointmentForm.value;

    const appointmentDateWithTime = formValue.appointmentDate + 'T10:00:00'; // Default time at 10 AM

    const appointment: Appointment = {
      ...formValue,
      appointmentDate: appointmentDateWithTime,
      patientId: this.patientId,
      id: this.appointmentId,
    };

    const operation = this.isEditMode
      ? this.appointmentService.updateAppointment(this.appointmentId!, appointment)
      : this.appointmentService.createAppointment(appointment);

    operation.subscribe({
      next: () => {
        this.loading = false;
        alert(`Appointment ${this.isEditMode ? 'updated' : 'created'} successfully!`);
        this.router.navigate(['/patients', this.patientId]);
      },
      error: (err) => {
        console.error(`Operation failed:`, err);
        this.loading = false;
        console.error('Full Backend Error:', err.error);
        alert(`Failed to ${this.isEditMode ? 'update' : 'create'} appointment. Check console for details.`);
      },
    });
  }

  get f() {
    return this.appointmentForm.controls;
  }
}
