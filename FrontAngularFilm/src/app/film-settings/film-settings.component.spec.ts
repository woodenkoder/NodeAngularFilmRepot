import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { FilmSettingsComponent } from './film-settings.component';

describe('FilmSettingsComponent', () => {
  let component: FilmSettingsComponent;
  let fixture: ComponentFixture<FilmSettingsComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ FilmSettingsComponent ]
    })
    .compileComponents();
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
