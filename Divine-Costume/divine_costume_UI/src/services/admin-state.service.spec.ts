import { TestBed } from '@angular/core/testing';
import { AdminStateService } from './admin-state.service';

describe('AdminStateService', () => {
    let service: AdminStateService;

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [AdminStateService]
        });
        service = TestBed.inject(AdminStateService);
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    it('should initialize with null active form', (done) => {
        service.activeAddForm$.subscribe(form => {
            expect(form).toBeNull();
            done();
        });
    });

    it('should set active add form', (done) => {
        service.setActiveAddForm('category');
        service.activeAddForm$.subscribe(form => {
            expect(form).toBe('category');
            done();
        });
    });

    it('should get active add form', () => {
        service.setActiveAddForm('variant');
        expect(service.getActiveAddForm()).toBe('variant');
    });

    it('should clear active add form', (done) => {
        service.setActiveAddForm('costume');
        service.clearActiveAddForm();
        service.activeAddForm$.subscribe(form => {
            expect(form).toBeNull();
            done();
        });
    });

    it('should update subscribers when form changes', (done) => {
        const formTypes: ('category' | 'variant' | 'costume' | null)[] = [];

        service.activeAddForm$.subscribe(form => {
            formTypes.push(form);

            if (formTypes.length === 4) {
                expect(formTypes).toEqual([null, 'category', 'variant', null]);
                done();
            }
        });

        service.setActiveAddForm('category');
        service.setActiveAddForm('variant');
        service.clearActiveAddForm();
    });
});
