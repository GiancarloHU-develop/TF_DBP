import { provideHttpClient } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UserProfileComponent } from './user-profile.component';
import { RouterTestingModule } from '@angular/router/testing';

describe('UserProfileComponent', () => {
  let component: UserProfileComponent;
  let fixture: ComponentFixture<UserProfileComponent>;

  beforeEach(async () => {

    const fakeUser = {
      id: 'MND-TEST',
      nombres: 'Giancarlo',
      apellidos: 'Huisa',
      correo: 'test@mindstep.com',
      telefono: '999999999',
      ocupacion: 'EMPLEADO',
      sector: 'TECNOLOGÍA',
      modalidad: 'REMOTO',
      nivelCargaMental: 'MODERADO'
    };
    localStorage.setItem('usuario_mindstep', JSON.stringify(fakeUser));

    await TestBed.configureTestingModule({

      imports: [UserProfileComponent, RouterTestingModule],
      providers: [provideHttpClient()]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UserProfileComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    localStorage.removeItem('usuario_mindstep');
  });

  it('should create', () => {

    expect(component).toBeTruthy();
  });
});
