import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { AuthService } from '../auth/auth.service';
import { RegisterRequest } from '../auth/auth.model';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css'],
  imports: [FormsModule, TranslatePipe],
})
export class RegisterComponent {
  private auth = inject(AuthService);
  private router = inject(Router);
  private toastr = inject(ToastrService);
  private translate = inject(TranslateService);

  readonly minPasswordLength = 8;
  register: RegisterRequest = { username: '', password: '', name: '', firstname: '', email: '' };
  submitting = signal(false);

  submit() {
    this.submitting.set(true);
    this.auth.register(this.register).subscribe({
      next: () => {
        this.toastr.success(
          this.translate.instant('auth.registered'),
          this.translate.instant('common.success'),
        );
        this.router.navigateByUrl('/film');
      },
      error: (err: HttpErrorResponse) => {
        this.submitting.set(false);
        this.toastr.error(
          err.error?.errorMessage ?? this.translate.instant('auth.registerFailed'),
          this.translate.instant('common.error'),
        );
      },
    });
  }
}
