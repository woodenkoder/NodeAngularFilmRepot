import { Component, inject } from '@angular/core';
import { Login } from '../login/login.interface';
import { LoginService } from '../login/login.service';
import { FormsModule } from '@angular/forms';
import { ConfirmationPopoverModule } from 'angular-confirmation-popover';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css'],
  imports: [FormsModule, ConfirmationPopoverModule],
})
export class LoginComponent {
  private loginService = inject(LoginService);

  login: Login = {
    username: '',
    password: '',
  };

  getUser(data: Login) {
    this.loginService.getUser(data);
  }
}
