import { TestBed } from '@angular/core/testing';

import { TerminalAddressDetailService } from './terminal-address-detail.service';

describe('TerminalAddressDetailService', () => {
    let service: TerminalAddressDetailService;

    beforeEach(() => {
        TestBed.configureTestingModule({});
        service = TestBed.inject(TerminalAddressDetailService);
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });
});
