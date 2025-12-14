import { Injectable } from '@angular/core';
import {ActivatedRouteSnapshot, CanActivate, Router, RouterStateSnapshot, UrlTree} from '@angular/router';
import { Observable } from 'rxjs';
import {AuthService} from "../../services/auth.service";

@Injectable({
  providedIn: 'root'
})
export class AdminGuard implements CanActivate {
  constructor(private authService: AuthService, private router: Router) {}

  canActivate(): boolean | UrlTree {

    if (!this.authService.isAuthenticated()) {
      const isAuthenticated = this.authService.isAuthenticated();
      console.log('AdminGuard: Is authenticated?', isAuthenticated);
      this.authService.logout();
      return this.router.createUrlTree(['/login']);
    }

    if (this.authService.isAdmin()) {
      return true;
    }

    console.warn('Access attempt blocked. User is not an administrator.');
    return this.router.createUrlTree(['/patients']);
  }
}
