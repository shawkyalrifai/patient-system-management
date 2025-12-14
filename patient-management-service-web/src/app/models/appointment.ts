import {AppointmentStatus} from './appointment-status';

export interface Appointment {

  id?: number;
  patientId: number;
  appointmentDate: string;
  reason: string;
  status: AppointmentStatus;
}
