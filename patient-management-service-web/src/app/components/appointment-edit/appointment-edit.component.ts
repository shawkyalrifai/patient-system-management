import { Component, OnInit } from '@angular/core';
import {FormBuilder, FormGroup, Validators} from "@angular/forms";
import {ActivatedRoute, Router} from "@angular/router";
import {AppointmentService} from "../../services/appointment.service";
import {Appointment} from "../../models/appointment";

@Component({
  selector: 'app-appointment-edit',
  templateUrl: './appointment-edit.component.html',
  styleUrls: ['./appointment-edit.component.css']
})
export class AppointmentEditComponent implements OnInit {
  appointmentForm!: FormGroup;
  appointmentId!: number;
  loading = true;
  submissionError: string | null = null;

  public patientIdForNavigation!: number;

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    public router: Router,
    private appointmentService: AppointmentService
  ) {}

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('appointmentId');

    if (idParam) {
      this.appointmentId = +idParam;
      this.loadAppointmentData(this.appointmentId);
    } else {
      this.router.navigate(['/patients']);
    }
  }
  private loadAppointmentData(id: number): void {
    this.appointmentService.getAppointmentById(id).subscribe({
      next: (data: Appointment) => {
        this.initForm(data);
        this.loading = false;
      },
      error: (err) => {
        console.error('Error fetching appointment:', err);
        this.submissionError = 'Failed to load appointment data.';
        this.loading = false;
      }
    });
  }

  private initForm(appointment: Appointment): void {
    this.patientIdForNavigation = appointment.patientId;

    this.appointmentForm = this.fb.group({
      id: [appointment.id],
      patientId: [appointment.patientId, Validators.required],
      appointmentDate: [this.formatDateForInput(appointment.appointmentDate), Validators.required],

      reason: [appointment.reason, [Validators.required, Validators.minLength(5)]],
      status: [appointment.status, Validators.required],
    });
  }

  private formatDateForInput(isoDateString: string): string {
    if (!isoDateString) return '';

    return isoDateString.substring(0, 16);
  }

  onSubmit(): void {
    if (this.appointmentForm.invalid) {
      this.appointmentForm.markAllAsTouched();
      return;
    }

    this.submissionError = null;

    const updatedData: Appointment = this.appointmentForm.value;

    this.appointmentService.updateAppointment(this.appointmentId, updatedData).subscribe({
      next: (res) => {
        alert('Appointment updated successfully!');
        this.router.navigate(['/patients', this.patientIdForNavigation]);
      },
      error: (err) => {
        console.error('Update failed:', err);
        this.submissionError = 'Failed to update appointment. Check permissions and server logs.';
      }
    });

  }}
