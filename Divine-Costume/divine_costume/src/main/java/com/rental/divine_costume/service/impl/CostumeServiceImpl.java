package com.rental.divine_costume.service.impl;

import com.rental.divine_costume.dto.requestdto.CompleteCostumeDto;
import com.rental.divine_costume.dto.requestdto.CostumeDto;
import com.rental.divine_costume.dto.requestdto.CostumePartsDto;
import com.rental.divine_costume.dto.requestdto.CostumePartsJoinDto;
import com.rental.divine_costume.dto.requestdto.NewVariantDto;
import com.rental.divine_costume.entity.items.Costume;
import com.rental.divine_costume.entity.items.CostumeParts;
import com.rental.divine_costume.entity.items.CostumeVariant;
import com.rental.divine_costume.mapper.*;
import com.rental.divine_costume.repository.*;
import com.rental.divine_costume.service.CostumeService;
import com.rental.divine_costume.service.NewVariantService;
import lombok.RequiredArgsConstructor;
import com.rental.divine_costume.dto.responsedto.PagedResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CostumeServiceImpl implements CostumeService {

    private final CostumeRepository costumeRepository;
    private final CostumePartsRepository partsRepository;
    private final CostumeVariantRepository variantRepository;

    private final CostumeMapper costumeMapper;
    private final CostumePartsMapper partsMapper;

    private final NewVariantService newVariantService;

    @Override
    public List<CompleteCostumeDto> createNewCostume(List<CostumePartsJoinDto> costumePartsJoin) {

        NewVariantDto variantDto = newVariantService.findById(
                costumePartsJoin.get(0).getCostumeDto().getCostumeVariantId());

        if (variantDto == null) {
            return null;
        }

        List<CompleteCostumeDto> completeCostumeDtoList = new ArrayList<>();

        for (int i = 0; i < costumePartsJoin.size(); i++) {

            CostumeDto costumeDto = costumePartsJoin.get(i).getCostumeDto();
            List<CostumePartsDto> partsDtoList = costumePartsJoin.get(i).getCostumePartsDto();

            Costume serialCostume = costumeRepository.findTopBySizeAndCostumeVariant_IdOrderByIdDesc(
                    costumeDto.getSize(), costumeDto.getCostumeVariantId());

            Integer serialNumber = 0;
            if (serialCostume != null && serialCostume.getSerialNumber() != null) {
                serialNumber = serialCostume.getSerialNumber();
            }
            costumeDto.setSerialNumber(serialNumber);

            for (int j = 0; j < costumeDto.getQuantity(); j++) {
                serialNumber += 1;
                costumeDto.setSerialNumber(serialNumber);
                costumeDto.setIsDeleted(false);
                Costume save = costumeRepository.save(costumeMapper.toEntity(costumeDto));

                for (int k = 0; k < partsDtoList.size(); k++) {
                    partsDtoList.get(k).setCostumeId(save.getId());
                    partsDtoList.get(k)
                            .setCostumeVariantPartsId(variantDto.getCostumeVariantPartsList().get(k).getId());
                }

                List<CostumeParts> costumeParts = partsRepository
                        .saveAll(partsDtoList.stream().map(partsMapper::toEntity).toList());

                CompleteCostumeDto completeCostumeDto = new CompleteCostumeDto();
                completeCostumeDto.setNewVariantDto(variantDto);
                completeCostumeDto.setCostumePartsDto(costumeParts.stream().map(partsMapper::toDto).toList());
                completeCostumeDto.setCostumeDto(costumeMapper.toDto(save));

                completeCostumeDtoList.add(completeCostumeDto);
            }
        }
        return completeCostumeDtoList;
    }

    @Override
    public List<CompleteCostumeDto> findAll() {
        List<Costume> costumes = costumeRepository.findAllByIsDeletedFalse();
        return convertToCompleteDtoList(costumes);
    }

    private List<CompleteCostumeDto> convertToCompleteDtoList(List<Costume> costumes) {
        if (costumes == null || costumes.isEmpty()) {
            return Collections.emptyList();
        }

        // Optimization: Bulk fetch parts
        List<Long> costumeIds = costumes.stream().map(Costume::getId).toList();
        List<CostumeParts> allParts = partsRepository.findByCostumeIdIn(costumeIds);
        Map<Long, List<CostumeParts>> partsMap = allParts.stream()
                .collect(Collectors.groupingBy(cp -> cp.getCostume().getId()));

        // Optimization: Bulk fetch variants
        List<Long> variantIds = costumes.stream().map(c -> c.getCostumeVariant().getId()).distinct().toList();
        List<NewVariantDto> variants = newVariantService.findAllByIds(variantIds);
        Map<Long, NewVariantDto> variantMap = variants.stream()
                .collect(Collectors.toMap(v -> v.getCostumeVariant().getId(), v -> v));

        List<CompleteCostumeDto> result = new ArrayList<>();
        for (Costume c : costumes) {
            NewVariantDto variantDto = variantMap.get(c.getCostumeVariant().getId());
            List<CostumeParts> costumeParts = partsMap.getOrDefault(c.getId(), Collections.emptyList());

            CompleteCostumeDto dto = new CompleteCostumeDto();
            dto.setCostumeDto(costumeMapper.toDto(c));
            dto.setNewVariantDto(variantDto);
            dto.setCostumePartsDto(costumeParts.stream().map(partsMapper::toDto).toList());

            result.add(dto);
        }
        return result;
    }

    @Override
    public PagedResponse<CompleteCostumeDto> findAllPaginated(int page, int size) {
        Pageable pageable = PageRequest.of(page, size, org.springframework.data.domain.Sort.by("id").descending());
        Page<Costume> costumesPage = costumeRepository.findAllByIsDeletedFalse(pageable);
        List<Costume> costumes = costumesPage.getContent();

        List<CompleteCostumeDto> content = convertToCompleteDtoList(costumes);

        return PagedResponse.<CompleteCostumeDto>builder()
                .content(content)
                .pageNumber(costumesPage.getNumber())
                .pageSize(costumesPage.getSize())
                .totalElements(costumesPage.getTotalElements())
                .totalPages(costumesPage.getTotalPages())
                .first(costumesPage.isFirst())
                .last(costumesPage.isLast())
                .empty(costumesPage.isEmpty())
                .build();
    }

    @Override
    public List<CompleteCostumeDto> findAllDeleted() {
        List<Costume> costumes = costumeRepository.findAllByIsDeletedTrue();
        return convertToCompleteDtoList(costumes);
    }

    @Override
    public List<CompleteCostumeDto> findByVariantDesc(String variantDesc) {
        CostumeVariant variant = variantRepository.findByVariantDescriptionAndIsDeletedFalse(variantDesc);

        if (variant == null) {
            return Collections.emptyList();
        }

        List<Costume> costumes = costumeRepository.findAllByCostumeVariantIdAndIsDeletedFalse(variant.getId());
        return convertToCompleteDtoList(costumes);
    }

    @Override
    public CompleteCostumeDto findById(Long costumeId) {

        Costume costume = costumeRepository.findByIdAndIsDeletedFalse(costumeId);

        if (costume == null) {
            return null;
        }

        NewVariantDto variantDto = newVariantService.findById(costume.getCostumeVariant().getId());
        List<CostumeParts> costumeParts = partsRepository.findAllByCostumeIdAndIsDeletedFalse(costumeId);

        CompleteCostumeDto costumeDto = new CompleteCostumeDto();
        costumeDto.setCostumeDto(costumeMapper.toDto(costume));
        costumeDto.setNewVariantDto(variantDto);
        costumeDto.setCostumePartsDto(costumeParts.stream().map(partsMapper::toDto).toList());

        return costumeDto;
    }

    @Override
    public CostumeDto softDeleteById(Long costumeId) {
        Optional<Costume> costume = costumeRepository.findById(costumeId);

        if (costume == null || costume.get().getIsDeleted() == true) {
            return null;
        }

        costume.get().setIsDeleted(true);
        Costume save = costumeRepository.save(costume.get());
        return costumeMapper.toDto(save);
    }

    @Override
    public CompleteCostumeDto updateCostume(CostumeDto costumeDto) {
        Costume costume = costumeRepository.findByIdAndIsDeletedFalse(costumeDto.getId());

        if (costume == null) {
            return null;
        }

        costume.setCostPrice(costumeDto.getCostPrice());
        costume.setRentalPrice(costumeDto.getRentalPrice());
        costume.setDeposit(costumeDto.getDeposit());
        costume.setStatus(costumeDto.getStatus());

        Costume save = costumeRepository.save(costume);
        NewVariantDto variantDto = newVariantService.findById(costumeDto.getCostumeVariantId());

        CompleteCostumeDto dto = new CompleteCostumeDto();
        dto.setCostumeDto(costumeDto);
        dto.setNewVariantDto(variantDto);
        return dto;
    }

    @Override
    public CostumeDto undeleteById(Long costumeId) {
        Costume costume = costumeRepository.findByIdAndIsDeletedTrue(costumeId);

        if (costume == null) {
            return null;
        }

        costume.setIsDeleted(false);
        Costume saved = costumeRepository.save(costume);
        return costumeMapper.toDto(saved);
    }

    @Override
    public boolean permanentlyDeleteById(Long costumeId) {
        Costume costume = costumeRepository.findByIdAndIsDeletedTrue(costumeId);

        if (costume == null) {
            return false;
        }

        // First delete all associated costume parts
        List<CostumeParts> costumeParts = partsRepository.findAllByCostumeId(costumeId);
        if (!costumeParts.isEmpty()) {
            partsRepository.deleteAll(costumeParts);
        }

        // Then permanently delete the costume
        costumeRepository.delete(costume);
        return true;
    }
}
