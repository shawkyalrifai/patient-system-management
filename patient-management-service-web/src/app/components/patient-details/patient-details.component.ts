// src/app/pages/patient-details/patient-details.component.ts
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import {AppointmentSearchResponse} from "../../models/appointment-search-response";
import {Patient} from "../../models/patient";
import {Appointment} from "../../models/appointment";
import {AppointmentStatus} from "../../models/appointment-status";
import {PatientService} from "../../services/patient.service";
import {AppointmentService} from "../../services/appointment.service";
import {AuthService} from "../../services/auth.service";
import {AppointmentFormComponent} from "../appointment-form/appointment-form.component";
import {FormGroup} from "@angular/forms";


@Component({
  selector: 'app-patient-details',
  templateUrl: './patient-details.component.html',
  styleUrls: ['./patient-details.component.css'],
})
export class PatientDetailsComponent implements OnInit {
  patientId!: number;
  patient!: Patient;
  public patientIdForNavigation!: number;
  appointmentForm!: FormGroup;
  appointmentId!: number;
  loading = true;
  submissionError: string | null = null;
  appointmentsResponse!: AppointmentSearchResponse;
  appointments: Appointment[] = [];

  loadingPatient = true;
  loadingAppointments = true;
  errorMessage: string | null = null;
  isAdmin = false;

  currentPage = 0;
  pageSize = 5;

  statusOptions = Object.values(AppointmentStatus);
  selectedStatusFilter: string | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private patientService: PatientService,
    private appointmentService: AppointmentService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.isAdmin = this.authService.isAdmin();

    this.route.params.subscribe(params => {
      this.patientId = +params['id'];
      this.loadPatientDetails();
      this.loadAppointments();
    });

  }

  loadPatientDetails(): void {
    this.loadingPatient = true;
    this.patientService.getPatientById(this.patientId).subscribe({
      next: (data) => {
        this.patient = data;
        this.loadingPatient = false;
      },
      error: (err) => {
        this.errorMessage = 'Patient not found or failed to load details.';
        this.loadingPatient = false;
      }
    });
  }

  loadAppointments(): void {
    this.loadingAppointments = true;
    this.appointmentService.getAppointmentsByPatient(
      this.patientId,
      this.currentPage,
      this.pageSize
    ).subscribe({
      next: (res) => {
        this.appointmentsResponse = res;
        this.appointments = res.content;
        this.loadingAppointments = false;
      },
      error: (err) => {
        console.error('Error fetching appointments:', err);
        this.loadingAppointments = false;
      }
    });
  }

  setAppointmentPage(page: number): void {
    if (page >= 0 && page < this.appointmentsResponse.totalPages) {
      this.currentPage = page;
      this.loadAppointments();
    }
  }


  editPatient(): void {
    this.router.navigate(['/patients/edit', this.patientId]);
  }

  deleteAppointment(id: number | undefined): void {
    if (!id || !confirm('Confirm deletion of this appointment.')) {
      return;
    }
    this.appointmentService.deleteAppointment(id).subscribe({
      next: () => {
        this.loadAppointments();
      },
      error: (err) => {
        alert('Failed to delete appointment.');
        console.error(err);
      }
    });
  }

  getAppointmentStatusClass(status: AppointmentStatus): string {
    switch(status) {
      case AppointmentStatus.COMPLETED: return 'status-completed';
      case AppointmentStatus.SCHEDULED: return 'status-scheduled';
      case AppointmentStatus.CANCELLED: return 'status-cancelled';
      default: return '';
    }
  }
  editAppointment(id: number | undefined): void {
    if (id) {
      this.router.navigate(['/appointments/edit',id]);
    }
  }
}
