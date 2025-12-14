import {Patient} from './patient';

export interface PatientSearchResponse {

  content: Patient[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  last: boolean;
}
