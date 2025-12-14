
import { Component, OnInit } from '@angular/core';

import { Router } from '@angular/router';
import {PatientSearchResponse} from "../../models/patient-search-response";
import {Patient} from "../../models/patient";
import {PatientService} from "../../services/patient.service";
import {AuthService} from "../../services/auth.service";
import {HttpResponse} from "@angular/common/http";

@Component({
  selector: 'app-patient-list',
  templateUrl: './patient-list.component.html',
  styleUrls: ['./patient-list.component.css'],
})
export class PatientListComponent implements OnInit {
  patientsResponse!: PatientSearchResponse;
  patients: Patient[] = [];
  loading = false;

  currentPage = 0;
  pageSize = 10;
  sortColumn = 'lastName';
  sortDirection = 'asc';

  searchTerm: string = '';


  isAdmin = false;

  constructor(
    private patientService: PatientService,
    private router: Router,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.isAdmin = this.authService.isAdmin();
    console.log('PatientListComponent isAdmin:', this.isAdmin);
    this.loadPatients();
  }

  onLogout(): void {
    this.authService.logout();
  }

  loadPatients(): void {
    this.loading = true;
    const sort = `${this.sortColumn},${this.sortDirection}`;

    this.patientService
      .getAllPatients(this.currentPage, this.pageSize, sort, this.searchTerm)
      .subscribe({
        next: (res) => {
          this.patientsResponse = res;
          this.patients = res.content;
          this.loading = false;
        },
        error: (err) => {
          console.error('Error fetching patients:', err);
          this.loading = false;

        },
      });
  }


  setPage(page: number): void {
    if (page >= 0 && page < this.patientsResponse.totalPages) {
      this.currentPage = page;
      this.loadPatients();
    }
  }

  sortBy(column: string): void {
    if (this.sortColumn === column) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = column;
      this.sortDirection = 'asc';
    }
    this.currentPage = 0;
    this.loadPatients();
  }


  search(): void {
    this.currentPage = 0;
    this.loadPatients();
  }


  viewDetails(id: number | undefined): void {
    if (id) {
      this.router.navigate(['/patients', id]);
    }
  }

  editPatient(id: number | undefined): void {
    if (id) {
      this.router.navigate(['/patients/edit', id]);
    }
  }

  deletePatient(id: number | undefined): void {
    if (!id || !confirm('Are you sure you want to delete this patient? This action cannot be undone.')) {
      return;
    }

    this.patientService.deletePatient(id).subscribe({
      next: () => {
        console.log(`Patient ${id} deleted.`);
        this.loadPatients(); // Reload list after deletion
      },
      error: (err) => {
        console.error('Failed to delete patient:', err);
        alert('Failed to delete patient. Check permissions or network.');
      },
    });
  }
  exportReport(): void {
    this.patientService.exportPatients('csv').subscribe((response: HttpResponse<Blob>) => {
      // 1. Create a download link
      const filename = response.headers.get('content-disposition')?.split(';')[1].split('filename=')[1].replace(/"/g, '');

      // @ts-ignore
      const blob = new Blob([response.body], { type: 'text/csv' });
      const downloadUrl = window.URL.createObjectURL(blob);

      // 2. Trigger the download
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = filename || 'patients_report.csv';
      link.click();
      window.URL.revokeObjectURL(downloadUrl);
    });
  }
}
