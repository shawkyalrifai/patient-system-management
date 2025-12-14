import { Injectable } from '@angular/core';
import {PatientSearchResponse} from "../models/patient-search-response";
import {Observable} from "rxjs";
import {HttpClient, HttpParams, HttpResponse} from "@angular/common/http";
import {Patient} from "../models/patient";
const BASE_URL = 'http://localhost:8080/api/patients';
@Injectable({
  providedIn: 'root'
})
export class PatientService {
  constructor(private http: HttpClient) {}
  getAllPatients(
    page: number,
    size: number,
    sort: string,
    search: string | null
  ): Observable<PatientSearchResponse> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString())
      .set('sort', sort);

    if (search) {
      params = params.set('search', search);
    }

    return this.http.get<PatientSearchResponse>(BASE_URL, { params });
  }

  getPatientById(id: number): Observable<Patient> {
    return this.http.get<Patient>(`${BASE_URL}/${id}`);
  }

  createPatient(patient: Patient): Observable<Patient> {
    return this.http.post<Patient>(BASE_URL, patient);
  }

  updatePatient(id: number, patient: Patient): Observable<Patient> {
    return this.http.put<Patient>(`${BASE_URL}/${id}`, patient);
  }

  deletePatient(id: number): Observable<void> {
    return this.http.delete<void>(`${BASE_URL}/${id}`);
  }

  exportPatients(format: string = 'csv', search: string | null = null): Observable<HttpResponse<Blob>> {
    let params = new HttpParams().set('format', format);

    if (search) {
      params = params.set('search', search);
    }

    // FIX: Changed this.apiUrl to BASE_URL
    return this.http.get(`${BASE_URL}/export`, {
      params: params,
      responseType: 'blob',
      observe: 'response'
    });
  }

}
