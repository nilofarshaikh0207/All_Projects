package com.rental.divine_costume.service.impl;

import com.rental.divine_costume.dto.requestdto.CostumeVariantDto;
import com.rental.divine_costume.dto.requestdto.CostumeVariantImageDto;
import com.rental.divine_costume.dto.requestdto.CostumeVariantPartsDto;
import com.rental.divine_costume.dto.requestdto.NewVariantDto;
import com.rental.divine_costume.entity.items.Category;
import com.rental.divine_costume.entity.items.CostumeVariant;
import com.rental.divine_costume.entity.items.CostumeVariantImage;
import com.rental.divine_costume.entity.items.CostumeVariantParts;
import com.rental.divine_costume.mapper.CostumeVariantImageMapper;
import com.rental.divine_costume.mapper.CostumeVariantMapper;
import com.rental.divine_costume.mapper.CostumeVariantPartsMapper;
import com.rental.divine_costume.repository.CategoryRepository;
import com.rental.divine_costume.repository.CostumeVariantImageRepository;
import com.rental.divine_costume.repository.CostumeVariantPartsRepository;
import com.rental.divine_costume.repository.CostumeVariantRepository;
import com.rental.divine_costume.repository.CostumeRepository;
import com.rental.divine_costume.entity.items.Costume;
import com.rental.divine_costume.service.NewVariantService;
import com.rental.divine_costume.dto.responsedto.PagedResponse;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.util.*;
import java.util.stream.Collectors;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;

@Service
@RequiredArgsConstructor
public class NewVariantServiceImpl implements NewVariantService {

    private final CostumeVariantRepository costumeVariantRepository;
    private final CostumeVariantImageRepository imageRepository;
    private final CostumeVariantPartsRepository partsRepository;
    private final CategoryRepository categoryRepository;
    private final CostumeRepository costumeRepository;

    private final CostumeVariantMapper variantMapper;
    private final CostumeVariantImageMapper imageMapper;
    private final CostumeVariantPartsMapper partsMapper;

    @Value("${file.upload-dir}")
    private String uploadDir;

    @Override
    public NewVariantDto createNewVariant(NewVariantDto newVariantDto,
            MultipartFile image1,
            MultipartFile image2,
            MultipartFile image3,
            List<MultipartFile> partImages) {

        CostumeVariantDto variantDto = newVariantDto.getCostumeVariant();
        CostumeVariantImageDto imageDto = newVariantDto.getCostumeVariantImage();
        List<CostumeVariantPartsDto> partsDto = newVariantDto.getCostumeVariantPartsList();

        CostumeVariant costumeVariants = costumeVariantRepository.findByVariantDescription(
                variantDto.getVariantDescription());

        if (costumeVariants != null) {
            return null;
        }

        CostumeVariant variantEntity = variantMapper.toEntity(variantDto);
        variantEntity.setIsActive(true); // Ensure new variants are active by default
        variantEntity.setIsDeleted(false);
        CostumeVariant variant = costumeVariantRepository.save(variantEntity);

        imageDto.setCostumeVariantId(variant.getId());

        if (image1 != null && !image1.isEmpty()) {
            imageDto.setImage1(saveImageToLocal(image1));
        }
        if (image2 != null && !image2.isEmpty()) {
            imageDto.setImage2(saveImageToLocal(image2));
        }
        if (image3 != null && !image3.isEmpty()) {
            imageDto.setImage3(saveImageToLocal(image3));
        }

        CostumeVariantImage image = imageRepository.save(imageMapper.toEntity(imageDto));

        List<CostumeVariantParts> partsEntities = new ArrayList<>();
        int partImageIndex = 0;

        for (CostumeVariantPartsDto dto : partsDto) {

            dto.setCostumeVariantId(variant.getId());

            if (partImages != null && partImages.size() > partImageIndex) {
                String partImagePath = saveImageToLocal(partImages.get(partImageIndex));
                dto.setPartImage(partImagePath);
            }

            partImageIndex++;
            partsEntities.add(partsMapper.toEntity(dto));
        }

        List<CostumeVariantParts> savedParts = partsRepository.saveAll(partsEntities);

        NewVariantDto response = new NewVariantDto();
        response.setCostumeVariant(variantMapper.toDto(variant));
        response.setCostumeVariantImage(imageMapper.toDto(image));
        response.setCostumeVariantPartsList(
                savedParts.stream()
                        .map(partsMapper::toDto)
                        .toList());

        return response;
    }

    private String saveImageToLocal(MultipartFile file) {

        try {
            if (file == null || file.isEmpty()) {
                return null;
            }

            if (!file.getContentType().toLowerCase().startsWith("image/")) {
                throw new RuntimeException("Only image files allowed");
            }

            String fileName = file.getOriginalFilename();
            Path uploadPath = Paths.get(uploadDir);
            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
            }

            Path filePath = uploadPath.resolve(fileName).normalize();

            // Methodology: if it already exists then use old if not then add new by the
            // name
            if (!Files.exists(filePath)) {
                Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);
            }

            return filePath.toString();

        } catch (IOException e) {
            throw new RuntimeException("Failed to store image", e);
        }
    }

    private String toImageUrlFromPath(String fullPath) {
        if (fullPath == null || fullPath.isBlank()) {
            return null;
        }

        Path path = Paths.get(fullPath);
        String fileName = path.getFileName().toString();

        return fileName;
    }

    @Override
    public List<NewVariantDto> findAll() {
        List<CostumeVariant> variantList = costumeVariantRepository.findByIsDeletedFalseOrderByIdDesc();
        return convertToDtoList(variantList);
    }

    private List<NewVariantDto> convertToDtoList(List<CostumeVariant> variantList) {
        if (variantList == null || variantList.isEmpty()) {
            return Collections.emptyList();
        }

        List<Long> variantIds = variantList.stream().map(CostumeVariant::getId).toList();

        // Bulk fetch images
        List<CostumeVariantImage> allImages = imageRepository.findAllByCostumeVariantIdIn(variantIds);
        Map<Long, CostumeVariantImage> imageMap = allImages.stream()
                .collect(Collectors.toMap(img -> img.getCostumeVariant().getId(), img -> img));

        // Bulk fetch parts
        List<CostumeVariantParts> allParts = partsRepository.findAllByCostumeVariantIdIn(variantIds);
        Map<Long, List<CostumeVariantParts>> partsMap = allParts.stream()
                .collect(Collectors.groupingBy(p -> p.getCostumeVariant().getId()));

        // Bulk fetch costume counts
        List<Object[]> counts = costumeRepository.countByCostumeVariantIdIn(variantIds);
        Map<Long, Long> countMap = counts.stream()
                .collect(Collectors.toMap(arr -> (Long) arr[0], arr -> (Long) arr[1]));

        List<NewVariantDto> result = new ArrayList<>();
        for (CostumeVariant variant : variantList) {
            NewVariantDto dto = new NewVariantDto();
            Long variantId = variant.getId();
            dto.setCostumeCount(countMap.getOrDefault(variantId, 0L));

            CostumeVariantImage images = imageMap.get(variantId);
            if (images != null) {
                images.setImage1(toImageUrlFromPath(images.getImage1()));
                images.setImage2(toImageUrlFromPath(images.getImage2()));
                images.setImage3(toImageUrlFromPath(images.getImage3()));
            }

            List<CostumeVariantParts> parts = partsMap.getOrDefault(variantId, Collections.emptyList());
            for (CostumeVariantParts p : parts) {
                p.setPartImage(toImageUrlFromPath(p.getPartImage()));
            }

            dto.setCostumeVariant(variantMapper.toDto(variant));
            if (images != null) {
                dto.setCostumeVariantImage(imageMapper.toDto(images));
            }
            dto.setCostumeVariantPartsList(parts.stream().map(partsMapper::toDto).toList());
            result.add(dto);
        }
        return result;
    }

    @Override
    public PagedResponse<NewVariantDto> findAllPaginated(int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("id").descending());
        Page<CostumeVariant> variantPage = costumeVariantRepository.findByIsDeletedFalse(pageable);
        List<NewVariantDto> content = convertToDtoList(variantPage.getContent());

        return PagedResponse.<NewVariantDto>builder()
                .content(content)
                .pageNumber(variantPage.getNumber())
                .pageSize(variantPage.getSize())
                .totalElements(variantPage.getTotalElements())
                .totalPages(variantPage.getTotalPages())
                .first(variantPage.isFirst())
                .last(variantPage.isLast())
                .empty(variantPage.isEmpty())
                .build();
    }

    @Override
    public List<NewVariantDto> findAllByIds(List<Long> ids) {
        if (ids == null || ids.isEmpty()) {
            return Collections.emptyList();
        }
        List<CostumeVariant> variants = costumeVariantRepository.findAllById(ids);
        return convertToDtoList(variants);
    }

    @Override
    public NewVariantDto findById(long id) {
        Optional<CostumeVariant> costumeVariant = costumeVariantRepository.findByIdAndIsDeletedFalse(id);

        if (costumeVariant.isEmpty())
            return null;

        CostumeVariant variant = costumeVariant.get();

        NewVariantDto newVariant = new NewVariantDto();
        CostumeVariantImage images = imageRepository.findByCostumeVariantId(id);
        images.setImage1(toImageUrlFromPath(images.getImage1()));
        images.setImage2(toImageUrlFromPath(images.getImage2()));
        images.setImage3(toImageUrlFromPath(images.getImage3()));
        List<CostumeVariantParts> parts = partsRepository.findAllByCostumeVariantId(id);
        for (CostumeVariantParts p : parts) {
            p.setPartImage(toImageUrlFromPath(p.getPartImage()));
        }

        newVariant.setCostumeVariant(variantMapper.toDto(variant));
        newVariant.setCostumeVariantImage(imageMapper.toDto(images));
        newVariant.setCostumeVariantPartsList(parts.stream().map(partsMapper::toDto).toList());
        newVariant.setCostumeCount(costumeRepository.countByCostumeVariant_IdAndIsDeletedFalse(id));

        return newVariant;
    }

    @Transactional
    @Override
    public NewVariantDto updateNewVariant(NewVariantDto newVariantDto,
            MultipartFile image1,
            MultipartFile image2,
            MultipartFile image3,
            List<MultipartFile> partImages) {

        if (newVariantDto == null || newVariantDto.getCostumeVariant() == null) {
            throw new IllegalArgumentException("NewVariantDto or CostumeVariant is null");
        }

        CostumeVariantDto costumeVariant = newVariantDto.getCostumeVariant();
        CostumeVariantImageDto variantImage = newVariantDto.getCostumeVariantImage();
        List<CostumeVariantPartsDto> partsList = newVariantDto.getCostumeVariantPartsList();

        Long variantId = costumeVariant.getId();
        Optional<CostumeVariant> variantGet = costumeVariantRepository.findById(variantId);

        if (variantGet.isEmpty()) {
            throw new IllegalStateException("Variant not found for id: " + variantId);
        }
        CostumeVariant variant = variantGet.get();
        Optional<Category> category = categoryRepository.findById(variant.getCategory().getId());

        variant.setCategory(category.get());
        variant.setVariantDescription(costumeVariant.getVariantDescription());
        variant.setStyle(costumeVariant.getStyle());
        variant.setPrimaryColor(costumeVariant.getPrimaryColor());
        variant.setSecondaryColor(costumeVariant.getSecondaryColor());
        variant.setTertiaryColor(costumeVariant.getTertiaryColor());
        variant.setNoOfPieces(costumeVariant.getNoOfPieces());
        CostumeVariant updatedVariant = costumeVariantRepository.save(variant);

        CostumeVariantImage image = imageRepository.findByCostumeVariantId(variantId);
        if (image == null) {
            image = new CostumeVariantImage();
            image.setCostumeVariant(variant);
        }

        // Sync image metadata from DTO (this handles deletions)
        image.setImage1(variantImage.getImage1());
        image.setImage2(variantImage.getImage2());
        image.setImage3(variantImage.getImage3());

        // Overwrite/Update with new uploads if provided
        if (image1 != null && !image1.isEmpty()) {
            image.setImage1(saveImageToLocal(image1));
        }
        if (image2 != null && !image2.isEmpty()) {
            image.setImage2(saveImageToLocal(image2));
        }
        if (image3 != null && !image3.isEmpty()) {
            image.setImage3(saveImageToLocal(image3));
        }

        CostumeVariantImage savedImage = imageRepository.save(image);

        List<CostumeVariantParts> parts = partsRepository.findAllByCostumeVariantId(variantId);
        for (int i = 0; i < parts.size(); i++) {
            CostumeVariantParts variantParts = parts.get(i);
            variantParts.setCostumeVariant(variant);
            if (partImages != null && partImages.size() > i) {
                String partImagePath = saveImageToLocal(partImages.get(i));
                variantParts.setPartImage(partImagePath);
            }
            variantParts.setPartName(partsList.get(i).getPartName());
        }
        List<CostumeVariantParts> savedParts = partsRepository.saveAll(parts);

        NewVariantDto variantDto = new NewVariantDto();
        variantDto.setCostumeVariant(variantMapper.toDto(updatedVariant));
        variantDto.setCostumeVariantImage(imageMapper.toDto(savedImage));
        variantDto.setCostumeVariantPartsList(savedParts.stream().map(partsMapper::toDto).toList());

        return variantDto;
    }

    @Override
    public CostumeVariantDto softDeleteByCostumeVariantId(long variantId) {

        Optional<CostumeVariant> costumeVariant = costumeVariantRepository.findByIdAndIsDeletedFalse(variantId);
        if (costumeVariant.isEmpty())
            return null;

        CostumeVariant variant = costumeVariant.get();

        variant.setIsDeleted(true);

        CostumeVariant saved = costumeVariantRepository.save(variant);

        // Soft delete associated costumes
        List<Costume> costumes = costumeRepository.findAllByCostumeVariantIdAndIsDeletedFalse(variantId);
        if (!costumes.isEmpty()) {
            costumes.forEach(c -> c.setIsDeleted(true));
            costumeRepository.saveAll(costumes);
        }

        return variantMapper.toDto(saved);
    }

    @Override
    public List<NewVariantDto> findByCategoryId(long categoryId) {
        List<CostumeVariant> variants = costumeVariantRepository.findByCategoryIdAndIsActiveTrueAndIsDeletedFalse(categoryId);
        return convertToDtoList(variants);
    }

    @Override
    public long getCostumeCount(long variantId) {
        return costumeRepository.countByCostumeVariant_IdAndIsDeletedFalse(variantId);
    }

    @Override
    public List<NewVariantDto> findAllDeleted() {
        List<CostumeVariant> deletedVariants = costumeVariantRepository.findByIsDeletedTrueOrderByIdDesc();
        return convertToDtoList(deletedVariants);
    }

    @Override
    public CostumeVariantDto undeleteByCostumeVariantId(long variantId) {
        Optional<CostumeVariant> costumeVariant = costumeVariantRepository.findByIdAndIsDeletedTrue(variantId);
        if (costumeVariant.isEmpty())
            return null;

        CostumeVariant variant = costumeVariant.get();
        variant.setIsDeleted(false);

        CostumeVariant saved = costumeVariantRepository.save(variant);

        return variantMapper.toDto(saved);
    }
}