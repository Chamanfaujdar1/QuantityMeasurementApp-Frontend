import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-auth',
  imports: [CommonModule, FormsModule],
  templateUrl: './auth.component.html',
  styleUrl: './auth.component.css'
})
export class AuthComponent implements OnInit {

  activeTab: 'login' | 'signup' = 'login';
  showPassword = false;
  errorMessage = '';
  successMessage = '';
  loading = false;
  redirectAfterLogin = '/home';

  loginData = { username: '', password: '' };
  signupData = { username: '', password: '' };

  // Google OAuth URL - redirects to Spring Boot which handles Google login
  googleAuthUrl = 'http://localhost:8080/oauth2/authorization/google';

  constructor(
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    // If already logged in, go to home
    if (this.authService.isLoggedIn()) {
      this.router.navigate(['/home']);
      return;
    }

    // Check if redirected from history guard
    this.route.queryParams.subscribe(params => {
      if (params['redirect'] === 'history') {
        this.redirectAfterLogin = '/history';
        this.successMessage = 'Please login to view history';
        this.cdr.markForCheck();
      }
    });
  }

  switchTab(tab: 'login' | 'signup') {
    this.activeTab = tab;
    this.errorMessage = '';
    this.successMessage = '';
    this.cdr.markForCheck();
  }

  togglePassword() {
    this.showPassword = !this.showPassword;
    this.cdr.markForCheck();
  }

  loginWithGoogle() {
    // Redirect to Spring Boot Google OAuth endpoint
    window.location.href = this.googleAuthUrl;
  }

  onLogin() {
    if (!this.loginData.username || !this.loginData.password) {
      this.errorMessage = 'Please fill in all fields';
      this.cdr.markForCheck();
      return;
    }

    this.loading = true;
    this.errorMessage = '';
    this.cdr.markForCheck();

    this.authService.login(this.loginData).subscribe({
      next: () => {
        this.loading = false;
        this.cdr.markForCheck();
        this.router.navigate([this.redirectAfterLogin]);
      },
      error: (err) => {
        this.loading = false;
        this.errorMessage = err.error?.message || 'Invalid username or password';
        this.cdr.markForCheck();
      }
    });
  }

  onSignup() {
    if (!this.signupData.username || !this.signupData.password) {
      this.errorMessage = 'Please fill in all fields';
      this.cdr.markForCheck();
      return;
    }

    this.loading = true;
    this.errorMessage = '';
    this.cdr.markForCheck();

    this.authService.register(this.signupData).subscribe({
      next: () => {
        this.loading = false;
        this.successMessage = 'Account created! Please login.';
        this.signupData = { username: '', password: '' };
        this.cdr.markForCheck();
        setTimeout(() => this.switchTab('login'), 1500);
      },
      error: (err) => {
        this.loading = false;
        this.errorMessage = err.error?.message || 'Registration failed';
        this.cdr.markForCheck();
      }
    });
  }

  goBack() {
    this.router.navigate(['/home']);
  }
}
