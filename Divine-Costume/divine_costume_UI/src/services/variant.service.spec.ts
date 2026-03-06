import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { VariantService } from './variant.service';
import { NewVariantDto } from '../models/variant.model';
import { MessageResponse } from '../models/message-response.model';
import { environment } from '../environments/environment';

describe('VariantService', () => {
    let service: VariantService;
    let httpMock: HttpTestingController;

    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [HttpClientTestingModule],
            providers: [VariantService]
        });
        service = TestBed.inject(VariantService);
        httpMock = TestBed.inject(HttpTestingController);
    });

    afterEach(() => {
        httpMock.verify();
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    it('should create a new variant', () => {
        const mockVariant: NewVariantDto = {
            costumeVariant: {
                categoryId: 1,
                variantDescription: 'BH_6_Yellow_Red_Pink_Saree',
                style: 'Saree',
                primaryColor: 'Yellow',
                secondaryColor: 'Red',
                tertiaryColor: 'Pink',
                noOfPieces: 6,
                isActive: true,
                isDeleted: false
            },
            costumeVariantImage: {
                // Frontend needs full URLs (e.g., "${environment.apiUrl}/api/variant/image?name=image.jpg")
                image1: `${environment.apiUrl}/api/variant/image?name=image1.jpg`,
                image2: 'http://example.com/image2.jpg',
                image3: 'http://example.com/image3.jpg',
                isDeleted: false
            }
        };

        const mockResponse: MessageResponse<NewVariantDto> = {
            status: 'success',
            message: 'Variant created successfully',
            data: mockVariant
        };

        service.createNewVariant(mockVariant).subscribe(response => {
            expect(response).toEqual(mockResponse);
        });

        const req = httpMock.expectOne(`${environment.apiUrl}/api/variant`);
        expect(req.request.method).toBe('POST');
        req.flush(mockResponse);
    });

    it('should get all variants', () => {
        const mockVariants: NewVariantDto[] = [
            {
                costumeVariant: {
                    categoryId: 1,
                    variantDescription: 'Test Variant',
                    style: 'Test',
                    primaryColor: 'Red',
                    noOfPieces: 1,
                    isActive: true,
                    isDeleted: false
                },
                costumeVariantImage: {
                    image1: 'test.jpg',
                    isDeleted: false
                }
            }
        ];

        const mockResponse: MessageResponse<NewVariantDto[]> = {
            status: 'success',
            message: 'Variants fetched successfully',
            data: mockVariants
        };

        service.getAllVariants().subscribe(response => {
            expect(response).toEqual(mockResponse);
        });

        const req = httpMock.expectOne(`${environment.apiUrl}/api/variant`);
        expect(req.request.method).toBe('GET');
        req.flush(mockResponse);
    });

    it('should get variant by id', () => {
        const variantId = 1;
        const mockVariant: NewVariantDto = {
            costumeVariant: {
                id: variantId,
                categoryId: 1,
                variantDescription: 'Test Variant',
                style: 'Test',
                primaryColor: 'Red',
                noOfPieces: 1,
                isActive: true,
                isDeleted: false
            },
            costumeVariantImage: {
                image1: 'test.jpg',
                isDeleted: false
            }
        };

        const mockResponse: MessageResponse<NewVariantDto> = {
            status: 'success',
            message: 'Variant fetched successfully',
            data: mockVariant
        };

        service.getVariantById(variantId).subscribe(response => {
            expect(response).toEqual(mockResponse);
        });

        const req = httpMock.expectOne(`${environment.apiUrl}/api/variant/${variantId}`);
        expect(req.request.method).toBe('GET');
        req.flush(mockResponse);
    });

    it('should update a variant', () => {
        const mockVariant: NewVariantDto = {
            costumeVariant: {
                id: 1,
                categoryId: 1,
                variantDescription: 'Updated Variant',
                style: 'Updated',
                primaryColor: 'Blue',
                noOfPieces: 2,
                isActive: true,
                isDeleted: false
            },
            costumeVariantImage: {
                image1: 'updated.jpg',
                isDeleted: false
            }
        };

        const mockResponse: MessageResponse<NewVariantDto> = {
            status: 'success',
            message: 'Variant updated successfully',
            data: mockVariant
        };

        service.updateVariant(mockVariant).subscribe(response => {
            expect(response).toEqual(mockResponse);
        });

        const req = httpMock.expectOne(`${environment.apiUrl}/api/variant`);
        expect(req.request.method).toBe('PUT');
        req.flush(mockResponse);
    });
});
