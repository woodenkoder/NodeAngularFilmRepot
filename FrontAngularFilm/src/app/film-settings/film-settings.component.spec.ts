import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { testProviders } from '../../testing/test-providers';

import { FilmSettingsComponent } from './film-settings.component';

describe('FilmSettingsComponent', () => {
  let component: FilmSettingsComponent;
  let fixture: ComponentFixture<FilmSettingsComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [FilmSettingsComponent],
      providers: testProviders,
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FilmSettingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
