import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { CategoryService } from './category.service';
import { CategoryDto, CategoryResponseDto } from '../models/category.model';
import { MessageResponse } from '../models/message-response.model';
import { environment } from '../environments/environment';

describe('CategoryService', () => {
    let service: CategoryService;
    let httpMock: HttpTestingController;

    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [HttpClientTestingModule],
            providers: [CategoryService]
        });
        service = TestBed.inject(CategoryService);
        httpMock = TestBed.inject(HttpTestingController);
    });

    afterEach(() => {
        httpMock.verify();
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    it('should add a category', () => {
        const mockCategory: CategoryDto = {
            categoryName: 'Test Category',
            shortCode: 'TC',
            isActive: true,
            isDeleted: false
        };

        const mockResponse: MessageResponse<CategoryResponseDto> = {
            status: 'success',
            message: 'Category added successfully',
            data: {
                id: 1,
                categoryName: 'Test Category',
                shortCode: 'TC',
                isActive: true,
                isDeleted: false
            }
        };

        service.addCategory(mockCategory).subscribe(response => {
            expect(response).toEqual(mockResponse);
        });

        const req = httpMock.expectOne(`${environment.apiUrl}/api/category`);
        expect(req.request.method).toBe('POST');
        req.flush(mockResponse);
    });

    it('should get all categories', () => {
        const mockCategories = [
            { id: 1, categoryName: 'Category 1', shortCode: 'C1' },
            { id: 2, categoryName: 'Category 2', shortCode: 'C2' }
        ];

        service.getAllCategories().subscribe(categories => {
            expect(categories.length).toBe(2);
            expect(categories).toEqual(mockCategories);
        });

        const req = httpMock.expectOne(`${environment.apiUrl}/api/category`);
        expect(req.request.method).toBe('GET');
        req.flush(mockCategories);
    });

    it('should update a category', () => {
        const categoryId = 1;
        const mockCategory: CategoryDto = {
            categoryName: 'Updated Category',
            shortCode: 'UC',
            isActive: true,
            isDeleted: false
        };

        const mockResponse: MessageResponse<CategoryResponseDto> = {
            status: 'success',
            message: 'Category updated successfully',
            data: {
                id: categoryId,
                categoryName: 'Updated Category',
                shortCode: 'UC',
                isActive: true,
                isDeleted: false
            }
        };

        service.updateCategory(categoryId, mockCategory).subscribe(response => {
            expect(response).toEqual(mockResponse);
        });

        const req = httpMock.expectOne(`${environment.apiUrl}/api/category/${categoryId}`);
        expect(req.request.method).toBe('PUT');
        req.flush(mockResponse);
    });

    it('should delete a category', () => {
        const categoryId = 1;
        const mockResponse: MessageResponse<string> = {
            status: 'success',
            message: 'Category deleted successfully',
            data: 'Category with ID 1 has been deleted.'
        };

        service.deleteCategory(categoryId).subscribe(response => {
            expect(response).toEqual(mockResponse);
        });

        const req = httpMock.expectOne(`${environment.apiUrl}/api/category/${categoryId}`);
        expect(req.request.method).toBe('DELETE');
        req.flush(mockResponse);
    });
});
