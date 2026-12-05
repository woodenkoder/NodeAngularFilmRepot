import { Component, inject } from '@angular/core';
import { RegisterService } from './register.service';
import { Register } from './register.interface';
import { FormsModule } from '@angular/forms';
import { ConfirmationPopoverModule } from 'angular-confirmation-popover';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css'],
  imports: [FormsModule, ConfirmationPopoverModule],
})
export class RegisterComponent {
  private registerService = inject(RegisterService);

  register: Register = {
    id_user: null,
    username: '',
    password: '',
    role: null,
    firstname: '',
    name: '',
    email: '',
  };

  createUser(data: Register) {
    this.registerService.createUser(data);
  }
}
