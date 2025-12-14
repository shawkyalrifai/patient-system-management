import {Appointment} from './appointment';

export interface AppointmentSearchResponse {
  content: Appointment[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  last: boolean;
}
