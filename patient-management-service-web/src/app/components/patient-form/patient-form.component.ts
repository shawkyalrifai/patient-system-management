import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import {PatientService} from "../../services/patient.service";
import {Patient} from "../../models/patient";
import {Observable} from "rxjs";


@Component({
  selector: 'app-patient-form',
  templateUrl: './patient-form.component.html',
  styleUrls: ['./patient-form.component.css'],
})
export class PatientFormComponent implements OnInit {
  patientForm!: FormGroup;
  isEditMode = false;
  patientId: number | null = null;
  loading = false;
  errorMessage: string | null = null;

  constructor(
    private fb: FormBuilder,
    private patientService: PatientService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.patientId = this.route.snapshot.params['id'] ? +this.route.snapshot.params['id'] : null;
    this.isEditMode = !!this.patientId;

    this.initForm();

    if (this.isEditMode && this.patientId) {
      this.loadPatientData(this.patientId);
    }
  }

  initForm(): void {
    const dateInPastValidator = (control: any) => {
      const date = new Date(control.value);
      const now = new Date();
      return date < now ? null : { dateInFuture: true };
    };

    this.patientForm = this.fb.group({
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      dateOfBirth: ['', [Validators.required, dateInPastValidator]],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', [Validators.required, Validators.pattern('^[0-9]{10,15}$')]],
    });
  }

  loadPatientData(id: number): void {
    this.loading = true;
    this.patientService.getPatientById(id).subscribe({
      next: (patient) => {
        this.patientForm.patchValue(patient);
        this.loading = false;
      },
      error: (err) => {
        this.errorMessage = 'Could not load patient data.';
        this.loading = false;
      },
    });
  }

  get f() {
    return this.patientForm.controls;
  }

  onSubmit(): void {
    this.errorMessage = null;

    if (this.patientForm.invalid) {
      this.patientForm.markAllAsTouched();
      return;
    }

    this.loading = true;
    const patientData: Patient = this.patientForm.value;

    let apiCall: Observable<Patient>;

    if (this.isEditMode && this.patientId) {
      apiCall = this.patientService.updatePatient(this.patientId, patientData);
    } else {
      apiCall = this.patientService.createPatient(patientData);
    }

    apiCall.subscribe({
      next: () => {
        this.router.navigate(['/patients']);
      },
      error: (err) => {
        this.errorMessage = err.error || 'Operation failed. Please check the data.';
        this.loading = false;
      },
      complete: () => {
        this.loading = false;
      }
    });
  }
}
