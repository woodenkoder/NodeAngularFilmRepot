import { EnvironmentProviders, Provider, importProvidersFrom } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { provideToastr } from 'ngx-toastr';
import { ConfirmationPopoverModule } from 'angular-confirmation-popover';

/** Providers shared by the unit tests: mocked HTTP backend, empty router, toastr and popover. */
export const testProviders: (Provider | EnvironmentProviders)[] = [
  provideHttpClient(),
  provideHttpClientTesting(),
  provideRouter([]),
  provideToastr(),
  importProvidersFrom(ConfirmationPopoverModule.forRoot()),
];
