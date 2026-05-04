import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs';
import { Router } from '@angular/router';

import { AuthService } from './core/services/auth.service';
import { User } from './core/models/user';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent implements OnInit {
  private readonly themeKey = 'app-theme';

  currentUser$!: Observable<User | null>;
  darkMode = localStorage.getItem(this.themeKey) === 'dark'
    || localStorage.getItem('public-theme') === 'dark';

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.authService.loadUserFromStorage();
    this.currentUser$ = this.authService.currentUser$;
  }

  toggleDarkMode(enabled: boolean): void {
    this.darkMode = enabled;
    localStorage.setItem(this.themeKey, enabled ? 'dark' : 'light');
    localStorage.setItem('public-theme', enabled ? 'dark' : 'light');
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/auth/login']);
  }
}
