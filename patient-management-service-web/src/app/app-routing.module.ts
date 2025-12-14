import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';


import { AuthGuard } from './core/auth/auth.guard';
import {LoginComponent} from "./components/login/login.component";
import {PatientDetailsComponent} from "./components/patient-details/patient-details.component";
import {PatientFormComponent} from "./components/patient-form/patient-form.component";
import {PatientListComponent} from "./components/patient-list/patient-list.component";
import { AppointmentFormComponent } from "./components/appointment-form/appointment-form.component";
import {AdminGuard} from "./core/auth/admin.guard";
import {RegisterComponent} from "./components/register/register.component";
import {AppointmentEditComponent} from "./components/appointment-edit/appointment-edit.component";

const routes: Routes = [

  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },

  {
    path: 'patients',
    component: PatientListComponent,
    canActivate: [AuthGuard]
  },
  {
    path: 'patients/new',
    component: PatientFormComponent,
    canActivate: [AuthGuard, AdminGuard]
  },
  {
    path: 'patients/edit/:id',
    component: PatientFormComponent,
    canActivate: [AuthGuard, AdminGuard]
  },

  {
    path: 'appointments/new/:patientId',
    component: AppointmentFormComponent,
    canActivate: [AuthGuard, AdminGuard]
  },
  // {
  //   path: 'appointments/edit/:appointmentId',
  //   component: AppointmentEditComponent,
  //   // canActivate: [AuthGuard, AdminGuard]
  // },

  {
    path: 'patients/:id', component: PatientDetailsComponent, canActivate: [AuthGuard],
    children: [
      { path: 'appointments/new', component: AppointmentFormComponent, canActivate: [AuthGuard, AdminGuard] },
      {path: 'appointments/:appointmentId/edit', component: AppointmentEditComponent
      }
    ]
  },

  { path: '**', redirectTo: 'patients' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
