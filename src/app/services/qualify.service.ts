import { inject, Injectable }                                 from '@angular/core';
import { BehaviorSubject, map, Observable }                   from 'rxjs';
import { TypeActionDriver }                                   from '../interfaces/type-action';
import { HttpClient }                                         from '@angular/common/http';
import { MyDevice }                                           from '../interfaces/my-device';
import { NotRecommend, ProfileDriver, Qualification }         from '../interfaces/qualify';
import { environment }                                        from 'src/environments/environment';
import { Device }                                             from '@capacitor/device';

@Injectable({
  providedIn: 'root'
})
export class QualifyService {
  private http = inject(HttpClient);
  private typeQualify$ = new BehaviorSubject<TypeActionDriver>(TypeActionDriver.Like);
  private myDevice$ = new BehaviorSubject<MyDevice>({} as MyDevice);
  private drivers$ = new BehaviorSubject<ProfileDriver[]>([]);
  private driverSelect$ = new BehaviorSubject<ProfileDriver>({} as ProfileDriver);
  private qualification$ = new BehaviorSubject<Qualification>({} as Qualification);
  private notRecommend$ = new BehaviorSubject<NotRecommend>({} as NotRecommend);

  constructor() {
    this.logs();
  }

  updateNotRecommend(data: NotRecommend): void {
    this.notRecommend$.next(data);
  }
  getQualification(): Observable<Qualification> {
    return this.qualification$.asObservable();
  }
  updateQualification(data: Qualification): void {
    this.qualification$.next(data);
  }
  getDriverSelect(): Observable<ProfileDriver> {
    return this.driverSelect$.asObservable();
  }
  updateDriverSelect(data: ProfileDriver): void {
    this.driverSelect$.next(data);
  }
  getDrivers(): Observable<ProfileDriver[]> {
    return this.drivers$.asObservable();
  }
  updateDrivers(data: ProfileDriver[]): void {
    this.drivers$.next(data);
  }
  getTypeQualify(): Observable<TypeActionDriver> {
    return this.typeQualify$.asObservable();
  }
  updateTypeQualify(data: TypeActionDriver): void {
    this.typeQualify$.next(data);
  }
  getMyDevice(): Observable<MyDevice> {
    return this.myDevice$.asObservable();
  }
  updateMyDevice(data: Partial<MyDevice>): void {
    const current = this.myDevice$.getValue();
    this.myDevice$.next({
      ...current,
      ...data
    });
  }

  getDriversByPlate(myDevice: MyDevice){
    return this.http.post<ProfileDriver[]>(`${environment.apiOld}/searchVehicleByDriverPlate`, myDevice)
    .pipe(map((data:ProfileDriver[]) => {
        this.updateDrivers(data);
        return data;
    }));
  }

  createQualification() {
    return this.http.post(`${environment.apiOld}/saveCalificacion`, this.qualification$.value).pipe(
      map((data: any) => { return data; })
    );
  }

  logs = async () => {
    const data = await Device.getInfo();
    const uuid = await Device.getId();
    this.updateMyDevice({
      serial: '',
      fechaRegistro: new Date(),
      token: '',
      placa: '',
      uuid: uuid.identifier,
      esVirtual: data.isVirtual,
      modelo: data.model,
      version: data.osVersion,
      plataforma: data.platform,
      manufacturer: data.manufacturer
    })
  };


  createRecommend() {
    return this.http.post(`${environment.apiOld}/recomendar`, {
      idDispositivo: this.myDevice$.value.uuid,
      idVinculacion: this.driverSelect$.value.idVinculacion,
    }).pipe(
      map((data: any) => { return data; })
    );
  }
  createNoRecommend() {
    return this.http.post(`${environment.apiOld}/no-recomendar`, {
      ...this.notRecommend$.value
    }).pipe(
      map((data: any) => { return data; })
    );
  }


}
