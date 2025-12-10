import { inject, Injectable }                                                                  from '@angular/core';
import { environment }                                                                         from 'src/environments/environment';
import { HttpClient, HttpHeaders }                                                             from '@angular/common/http';
import { BehaviorSubject, combineLatest, map, Observable }                                     from 'rxjs';
import { CommentQualify }                                                                      from '../interfaces/qualify';

@Injectable({
  providedIn: 'root'
})
export class CommentsQualifyService {
  private http = inject(HttpClient);

  private commentsGoodDriver$ = new BehaviorSubject<CommentQualify[]>([]);
  private commentsGoodVehicle$ = new BehaviorSubject<CommentQualify[]>([]);

  private commentsBadDriver$ = new BehaviorSubject<CommentQualify[]>([]);
  private commentsBadVehicle$ = new BehaviorSubject<CommentQualify[]>([]);

  constructor() {
    this.getCommentsBadVehicle();
    this.getCommentsBadDriver();

    this.getCommentsGoodVehicle();
    this.getCommentsGoodDriver();
  }
  getCommentsGood(): Observable<{ driver: CommentQualify[], vehicle: CommentQualify[] }> {
    return combineLatest([
      this.commentsGoodDriver$.asObservable(),
      this.commentsGoodVehicle$.asObservable()
    ]).pipe(
      map(([driver, vehicle]) => ({ driver, vehicle }))
    );
  }
  getCommentsBad(): Observable<{ driver: CommentQualify[], vehicle: CommentQualify[] }> {
    return combineLatest([
      this.commentsBadDriver$.asObservable(),
      this.commentsBadVehicle$.asObservable()
    ]).pipe(
      map(([driver, vehicle]) => ({ driver, vehicle }))
    );
  }





  getCommentsBadVehicle() {
    this.http.get<CommentQualify[]>(`${environment.apiOld}/getCommentsByType`, {
      headers: new HttpHeaders({'X-Auto-Params': 'true','X-Type': 'VEHICULO','X-Negative': '1'})
    }).subscribe({
      next: (data) => this.commentsBadVehicle$.next(data)
    });
  }

  getCommentsBadDriver() {
    this.http.get<CommentQualify[]>(`${environment.apiOld}/getCommentsByType`, {
      headers: new HttpHeaders({ 'X-Auto-Params': 'true','X-Type': 'CONDUCTOR','X-Negative': '1'})
    }).subscribe({
      next: (data) => this.commentsBadDriver$.next(data)
    });
  }

  getCommentsGoodVehicle() {
    this.http.get<CommentQualify[]>(`${environment.apiOld}/getCommentsByType`, {
      headers: new HttpHeaders({'X-Auto-Params': 'true','X-Type': 'VEHICULO','X-Negative': '0'})
    }).subscribe({
      next: (data) => this.commentsGoodVehicle$.next(data)
    });
  }

  getCommentsGoodDriver() {
    this.http.get<CommentQualify[]>(`${environment.apiOld}/getCommentsByType`, {
      headers: new HttpHeaders({'X-Auto-Params': 'true','X-Type': 'CONDUCTOR','X-Negative': '0'})
    }).subscribe({
      next: (data) => this.commentsGoodDriver$.next(data)
    });
  }
}
