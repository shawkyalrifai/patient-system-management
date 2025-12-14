import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { LoginComponent } from './components/login/login.component';
import { RegisterComponent } from './components/register/register.component';
import {FormsModule, ReactiveFormsModule} from "@angular/forms";
import {HttpClientModule} from "@angular/common/http";
import { PatientDetailsComponent } from './components/patient-details/patient-details.component';
import { PatientFormComponent } from './components/patient-form/patient-form.component';
import { PatientListComponent } from './components/patient-list/patient-list.component';
import { AppointmentFormComponent } from './components/appointment-form/appointment-form.component';
import {TokenInterceptorProvider} from "./core/auth/token.interceptor";
import { AppointmentEditComponent } from './components/appointment-edit/appointment-edit.component';

@NgModule({
  declarations: [
    AppComponent,
    LoginComponent,
    RegisterComponent,
    PatientDetailsComponent,
    PatientFormComponent,
    PatientListComponent,
    AppointmentFormComponent,
    AppointmentEditComponent
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    HttpClientModule,
    FormsModule,
    ReactiveFormsModule,
  ],
  providers: [TokenInterceptorProvider,],
  bootstrap: [AppComponent]
})
export class AppModule { }
