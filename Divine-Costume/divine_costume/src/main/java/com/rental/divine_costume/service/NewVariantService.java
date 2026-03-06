package com.rental.divine_costume.service;

import com.rental.divine_costume.dto.requestdto.CostumeVariantDto;
import com.rental.divine_costume.dto.requestdto.NewVariantDto;
import com.rental.divine_costume.dto.responsedto.PagedResponse;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

public interface NewVariantService {

        NewVariantDto createNewVariant(NewVariantDto newVariantDto,
                        MultipartFile image1,
                        MultipartFile image2,
                        MultipartFile image3,
                        List<MultipartFile> partImages);

        List<NewVariantDto> findAll();

        PagedResponse<NewVariantDto> findAllPaginated(int page, int size);

        List<NewVariantDto> findAllByIds(List<Long> ids);

        NewVariantDto findById(long variantId);

        NewVariantDto updateNewVariant(NewVariantDto newVariantDto,
                        MultipartFile image1,
                        MultipartFile image2,
                        MultipartFile image3,
                        List<MultipartFile> partImages);

        CostumeVariantDto softDeleteByCostumeVariantId(long variantId);

        long getCostumeCount(long variantId);
        
        // Find all deleted variants for bin
        List<NewVariantDto> findAllDeleted();
        
        // Undelete a variant (restore from bin)
        CostumeVariantDto undeleteByCostumeVariantId(long variantId);

        List<NewVariantDto> findByCategoryId(long categoryId);
}
