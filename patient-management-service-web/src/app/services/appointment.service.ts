import { Injectable } from '@angular/core';
import {HttpClient, HttpParams} from "@angular/common/http";
import {Observable} from "rxjs";
import {AppointmentSearchResponse} from "../models/appointment-search-response";
import {Appointment} from "../models/appointment";
const BASE_URL = 'http://localhost:8080/api';
@Injectable({
  providedIn: 'root'
})
export class AppointmentService {
  constructor(private http: HttpClient) {}

  getAppointmentsByPatient(
    patientId: number,
    page: number,
    size: number
  ): Observable<AppointmentSearchResponse> {
    const url = `${BASE_URL}/patients/${patientId}/appointments`;
    const params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());

    return this.http.get<AppointmentSearchResponse>(url, { params });
  }

  getAppointmentById(id: number): Observable<Appointment> {
    return this.http.get<Appointment>(`${BASE_URL}/${id}`);
  }

  createAppointment(appointment: Appointment): Observable<Appointment> {
    return this.http.post<Appointment>(`${BASE_URL}/appointments`, appointment);
  }

  updateAppointment(id: number, appointment: Appointment): Observable<Appointment> {
    return this.http.put<Appointment>(`${BASE_URL}/appointments/${id}`, appointment);
  }

  deleteAppointment(id: number): Observable<void> {
    return this.http.delete<void>(`${BASE_URL}/appointments/${id}`);
  }
}
