package com.rental.divine_costume.service;

import com.rental.divine_costume.dto.requestdto.CompleteCostumeDto;
import com.rental.divine_costume.dto.requestdto.CostumeDto;
import com.rental.divine_costume.dto.requestdto.CostumePartsJoinDto;
import com.rental.divine_costume.dto.responsedto.PagedResponse;

import java.util.List;

public interface CostumeService {
    List<CompleteCostumeDto> createNewCostume(List<CostumePartsJoinDto> costumePartsJoinDto);

    List<CompleteCostumeDto> findAll();

    PagedResponse<CompleteCostumeDto> findAllPaginated(int page, int size);

    CompleteCostumeDto findById(Long costumeId);

    CostumeDto softDeleteById(Long costumeId);

    CompleteCostumeDto updateCostume(CostumeDto costumeDto);

    List<CompleteCostumeDto> findAllDeleted();

    List<CompleteCostumeDto> findByVariantDesc(String variantDesc);
    
    // Undelete a costume (restore from bin)
    CostumeDto undeleteById(Long costumeId);
    
    // Permanently delete a costume (hard delete)
    boolean permanentlyDeleteById(Long costumeId);
}
