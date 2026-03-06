import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class AdminStateService {
    private activeAddFormSubject = new BehaviorSubject<'category' | 'variant' | 'costume' | null>(null);
    public activeAddForm$: Observable<'category' | 'variant' | 'costume' | null> = this.activeAddFormSubject.asObservable();

    setActiveAddForm(formType: 'category' | 'variant' | 'costume' | null): void {
        this.activeAddFormSubject.next(formType);
    }

    getActiveAddForm(): 'category' | 'variant' | 'costume' | null {
        return this.activeAddFormSubject.value;
    }

    clearActiveAddForm(): void {
        this.activeAddFormSubject.next(null);
    }
}
