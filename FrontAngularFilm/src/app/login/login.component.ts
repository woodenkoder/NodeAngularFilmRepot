import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { Router, RouterLink } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '../auth/auth.service';
import { Credentials } from '../auth/auth.model';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css'],
  imports: [FormsModule, RouterLink],
})
export class LoginComponent {
  private auth = inject(AuthService);
  private router = inject(Router);
  private toastr = inject(ToastrService);

  login: Credentials = { username: '', password: '' };
  submitting = signal(false);

  submit() {
    this.submitting.set(true);
    this.auth.login(this.login).subscribe({
      next: ({ user }) => {
        this.toastr.success(`Welcome back, ${user.username}!`, 'Logged in');
        this.router.navigateByUrl('/film');
      },
      error: (err: HttpErrorResponse) => {
        this.submitting.set(false);
        this.toastr.error(err.error?.errorMessage ?? 'Could not log in.', 'Error');
      },
    });
  }
}
