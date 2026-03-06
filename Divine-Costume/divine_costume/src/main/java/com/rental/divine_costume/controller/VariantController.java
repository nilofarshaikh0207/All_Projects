package com.rental.divine_costume.controller;

import com.rental.divine_costume.dto.requestdto.CostumeVariantDto;
import com.rental.divine_costume.dto.requestdto.NewVariantDto;
import com.rental.divine_costume.dto.responsedto.PagedResponse;
import com.rental.divine_costume.messageResponse.MessageResponse;
import com.rental.divine_costume.service.NewVariantService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import jakarta.servlet.http.HttpServletRequest;

import java.io.IOException;
import java.net.MalformedURLException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.UUID;

@RestController
@RequestMapping("/api/variant")
@Slf4j
@CrossOrigin(origins = "*")
public class VariantController {

    private final NewVariantService newVariantService;
    private final Path uploadDir;

    public VariantController(@Value("${file.upload-dir}") String uploadDir, NewVariantService newVariantService) {
        this.uploadDir = Paths.get(uploadDir).toAbsolutePath().normalize();
        this.newVariantService = newVariantService;
    }

    @GetMapping("/paginated")
    public ResponseEntity<MessageResponse<PagedResponse<NewVariantDto>>> findAllPaginated(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        PagedResponse<NewVariantDto> pagedData = newVariantService.findAllPaginated(page, size);
        if (pagedData == null || pagedData.getContent().isEmpty()) {
            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(MessageResponse.error(HttpStatus.NOT_FOUND,
                            "No variants found"));
        }

        return ResponseEntity.ok(MessageResponse.success(pagedData, "Paginated variants found"));
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<MessageResponse<NewVariantDto>> createNewVariant(
            @RequestPart("variant") NewVariantDto newVariantDto,
            @RequestPart(value = "image1", required = false) MultipartFile image1,
            @RequestPart(value = "image2", required = false) MultipartFile image2,
            @RequestPart(value = "image3", required = false) MultipartFile image3,
            @RequestPart(value = "partImages", required = false) List<MultipartFile> partImages) {
        NewVariantDto variantDto = newVariantService.createNewVariant(newVariantDto, image1, image2, image3,
                partImages);

        if (variantDto == null) {
            return ResponseEntity
                    .status(HttpStatus.FOUND)
                    .body(MessageResponse.error(HttpStatus.FOUND,
                            "Variant already exists with description: "
                                    + newVariantDto.getCostumeVariant().getVariantDescription()));
        }
        return ResponseEntity.ok(MessageResponse.success(variantDto, "New variant created."));
    }

    @GetMapping("/image")
    public ResponseEntity<Resource> getImage(@RequestParam String name) {

        try {
            Path imagePath = uploadDir.resolve(name).normalize();

            if (!imagePath.startsWith(uploadDir)) {
                return ResponseEntity.badRequest().build();
            }

            Resource resource = new UrlResource(imagePath.toUri());

            if (!resource.exists()) {
                return ResponseEntity.notFound().build();
            }

            String contentType = Files.probeContentType(imagePath);
            if (contentType == null) {
                contentType = MediaType.APPLICATION_OCTET_STREAM_VALUE;
            }

            return ResponseEntity.ok()
                    .contentType(MediaType.parseMediaType(contentType))
                    .header(HttpHeaders.CACHE_CONTROL, "max-age=3600")
                    .body(resource);

        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    @GetMapping
    public ResponseEntity<MessageResponse<List<NewVariantDto>>> findAll() {

        List<NewVariantDto> variantDtos = newVariantService.findAll();
        return ResponseEntity.ok(MessageResponse.success(variantDtos, "Fetch all variants"));
    }

    @GetMapping("/{variantId}")
    public ResponseEntity<MessageResponse<NewVariantDto>> findById(@PathVariable long variantId) {

        NewVariantDto variantDtos = newVariantService.findById(variantId);
        if (variantDtos == null) {
            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(MessageResponse.error(HttpStatus.NOT_FOUND,
                            "Variant not found with given id: " + variantId));
        }

        return ResponseEntity.ok(MessageResponse.success(variantDtos, "Fetch variants by id: " + variantId));
    }

    @GetMapping("/{variantId}/costume-count")
    public ResponseEntity<MessageResponse<Long>> getCostumeCount(@PathVariable long variantId) {
        long count = newVariantService.getCostumeCount(variantId);
        return ResponseEntity.ok(MessageResponse.success(count, "Costume count for variant id: " + variantId));
    }

    @PutMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<MessageResponse<NewVariantDto>> updateVariant(
            @RequestPart("variant") NewVariantDto newVariantDto,
            @RequestPart(value = "image1", required = false) MultipartFile image1,
            @RequestPart(value = "image2", required = false) MultipartFile image2,
            @RequestPart(value = "image3", required = false) MultipartFile image3,
            @RequestPart(value = "partImages", required = false) List<MultipartFile> partImages) {

        NewVariantDto variantDto = newVariantService.updateNewVariant(newVariantDto, image1, image2, image3,
                partImages);

        if (variantDto == null) {
            return ResponseEntity
                    .status(HttpStatus.BAD_REQUEST)
                    .body(MessageResponse.error(HttpStatus.BAD_REQUEST,
                            "Variant updation fail with Id: " + newVariantDto.getCostumeVariant().getId()));
        }
        return ResponseEntity.ok(MessageResponse.success(variantDto,
                "Variant updated successfully with Id: " + variantDto.getCostumeVariant().getId()));
    }

    @DeleteMapping("/{variantId}")
    public ResponseEntity<MessageResponse<CostumeVariantDto>> softDeleteVariantById(@PathVariable long variantId) {
        CostumeVariantDto variantDtos = newVariantService.softDeleteByCostumeVariantId(variantId);
        if (variantDtos == null) {
            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(MessageResponse.error(HttpStatus.NOT_FOUND,
                            "Variant not found with given id: " + variantId));
        }

        return ResponseEntity.ok(MessageResponse.success(variantDtos, "Variant deleted by id: " + variantId));
    }

    @GetMapping("/deleted")
    public ResponseEntity<MessageResponse<List<NewVariantDto>>> findAllDeletedVariants() {
        List<NewVariantDto> deletedVariants = newVariantService.findAllDeleted();
        return ResponseEntity.ok(MessageResponse.success(deletedVariants, "Fetch all deleted variants"));
    }

    @PutMapping("/undelete/{variantId}")
    public ResponseEntity<MessageResponse<CostumeVariantDto>> undeleteVariantById(@PathVariable long variantId) {
        CostumeVariantDto variantDto = newVariantService.undeleteByCostumeVariantId(variantId);
        if (variantDto == null) {
            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(MessageResponse.error(HttpStatus.NOT_FOUND,
                            "Deleted variant not found with given id: " + variantId));
        }

        return ResponseEntity.ok(MessageResponse.success(variantDto, "Variant restored from bin by id: " + variantId));
    }

    @GetMapping("/category/{categoryId}")
    public ResponseEntity<MessageResponse<List<NewVariantDto>>> getVariantsByCategory(@PathVariable Long categoryId) {
        List<NewVariantDto> variants = newVariantService.findByCategoryId(categoryId);
        return ResponseEntity.ok(MessageResponse.success(variants, "Variants found for category ID: " + categoryId));
    }
}