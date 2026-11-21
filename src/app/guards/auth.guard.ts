import { Injectable } from '@angular/core';
import { CanActivate, Router, UrlTree } from '@angular/router';
import { DbTask } from '../services/db-task';

@Injectable({
  providedIn: 'root',
})
export class AuthGuard implements CanActivate {
  constructor(
    private dbTask: DbTask,
    private router: Router
  ) {}

  async canActivate(): Promise<boolean | UrlTree> {
    const hasSession = await this.dbTask.hasActiveSession();
    if (hasSession) {
      return true;
    }
    return this.router.createUrlTree(['/login']);
  }
}