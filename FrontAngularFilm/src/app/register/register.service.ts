import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';
import { Register } from './register.interface';

@Injectable({ providedIn: 'root' })
export class RegisterService {
  private http = inject(HttpClient);
  private toastr = inject(ToastrService);
  private router = inject(Router);

  createUser(data: Register) {
    this.http.post(`/api/registers`, data).subscribe({
      next: () => {
        this.toastr.success('You have been registered with success.', 'Success');
        this.router.navigateByUrl('/');
      },
      error: (err) => {
        console.log('Error occured:', err);
        this.toastr.error('Username is already use, please choose an other', 'Error occured');
      },
    });
  }
}
