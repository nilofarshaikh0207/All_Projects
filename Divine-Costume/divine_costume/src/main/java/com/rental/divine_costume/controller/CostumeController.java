package com.rental.divine_costume.controller;

import com.rental.divine_costume.dto.requestdto.CompleteCostumeDto;
import com.rental.divine_costume.dto.requestdto.CostumeDto;
import com.rental.divine_costume.dto.requestdto.CostumePartsJoinDto;
import com.rental.divine_costume.messageResponse.MessageResponse;
import com.rental.divine_costume.service.CostumeService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.rental.divine_costume.dto.responsedto.PagedResponse;
import java.util.List;

@RestController
@RequestMapping("/api/costume")
@RequiredArgsConstructor
@Slf4j
@CrossOrigin(origins = "*")
public class CostumeController {

    private final CostumeService costumeService;

    @GetMapping("/paginated")
    public ResponseEntity<MessageResponse<PagedResponse<CompleteCostumeDto>>> findAllCostumesPaginated(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        PagedResponse<CompleteCostumeDto> pagedData = costumeService.findAllPaginated(page, size);

        if (pagedData == null || pagedData.getContent().isEmpty()) {
            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(MessageResponse.error(HttpStatus.NOT_FOUND,
                            "No costumes found"));
        }
        return ResponseEntity.ok(MessageResponse.success(pagedData, "Paginated costumes found"));
    }

    @PostMapping
    public ResponseEntity<MessageResponse<List<CompleteCostumeDto>>> addNewCostume(
            @RequestBody List<CostumePartsJoinDto> costumePartsJoin) {

        if (costumePartsJoin == null) {
            return ResponseEntity
                    .status(HttpStatus.BAD_REQUEST)
                    .body(MessageResponse.error(HttpStatus.BAD_REQUEST,
                            "Costume data is null"));
        }

        List<CompleteCostumeDto> dto = costumeService.createNewCostume(costumePartsJoin);

        if (dto == null) {
            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(MessageResponse.error(HttpStatus.NOT_FOUND,
                            "Variant is null"));
        }

        return ResponseEntity.ok(MessageResponse.success(dto, "New variant created."));
    }

    @GetMapping
    public ResponseEntity<MessageResponse<List<CompleteCostumeDto>>> findAllCostumes() {
        List<CompleteCostumeDto> costumeDtoList = costumeService.findAll();
        return ResponseEntity.ok(MessageResponse.success(costumeDtoList, "All costumes are found"));
    }

    @GetMapping("/delete")
    public ResponseEntity<MessageResponse<List<CompleteCostumeDto>>> findAllDeletedCostumes() {
        List<CompleteCostumeDto> costumeDtoList = costumeService.findAllDeleted();
        return ResponseEntity.ok(MessageResponse.success(costumeDtoList, "All deleted costumes are found"));
    }

    @GetMapping("/{costumeId}")
    public ResponseEntity<MessageResponse<CompleteCostumeDto>> findAllCostumesById(@PathVariable Long costumeId) {
        CompleteCostumeDto dto = costumeService.findById(costumeId);

        if (dto == null) {
            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(MessageResponse.error(HttpStatus.NOT_FOUND,
                            "Costume not found with given ID: " + costumeId));
        }
        return ResponseEntity.ok(MessageResponse.success(dto, "Costume found with given ID: " + costumeId));
    }

    @GetMapping("/variant")
    public ResponseEntity<MessageResponse<List<CompleteCostumeDto>>> findAllCostumesByVariantDesc(
            @RequestParam String variantDesc) {
        List<CompleteCostumeDto> dto = costumeService.findByVariantDesc(variantDesc);

        if (dto == null) {
            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(MessageResponse.error(HttpStatus.NOT_FOUND,
                            "Costume not found with given variant description : " + variantDesc));
        }
        return ResponseEntity.ok(MessageResponse.success(dto, "Costume found with given ID: " + variantDesc));
    }

    @PutMapping
    public ResponseEntity<MessageResponse<CompleteCostumeDto>> updateCostume(@RequestBody CostumeDto costumeDto) {
        if (costumeDto == null) {
            return ResponseEntity
                    .status(HttpStatus.BAD_REQUEST)
                    .body(MessageResponse.error(HttpStatus.BAD_REQUEST,
                            "Costume data is null"));
        }

        CompleteCostumeDto updateCostume = costumeService.updateCostume(costumeDto);

        if (updateCostume == null || costumeDto.getId() != updateCostume.getCostumeDto().getId()) {
            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(MessageResponse.error(HttpStatus.NOT_FOUND,
                            "Costume not found"));
        }
        return ResponseEntity.ok(MessageResponse.success(updateCostume, "Costume updated successfully.."));
    }

    @DeleteMapping("/{costumeId}")
    public ResponseEntity<MessageResponse<CostumeDto>> softDeleteCostumeById(@PathVariable Long costumeId) {

        CostumeDto deleteCostume = costumeService.softDeleteById(costumeId);

        if (deleteCostume == null) {
            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(MessageResponse.error(HttpStatus.NOT_FOUND,
                            "Costume not found with given ID: " + costumeId));
        }
        return ResponseEntity
                .ok(MessageResponse.success(deleteCostume, "Costume soft deleted with given ID: " + costumeId));
    }

    @PutMapping("/undelete/{costumeId}")
    public ResponseEntity<MessageResponse<CostumeDto>> undeleteCostumeById(@PathVariable Long costumeId) {
        CostumeDto costumeDto = costumeService.undeleteById(costumeId);

        if (costumeDto == null) {
            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(MessageResponse.error(HttpStatus.NOT_FOUND,
                            "Deleted costume not found with given ID: " + costumeId));
        }

        return ResponseEntity.ok(MessageResponse.success(costumeDto, "Costume restored from bin with ID: " + costumeId));
    }

    @DeleteMapping("/permanent/{costumeId}")
    public ResponseEntity<MessageResponse<String>> permanentlyDeleteCostumeById(@PathVariable Long costumeId) {
        boolean deleted = costumeService.permanentlyDeleteById(costumeId);

        if (!deleted) {
            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(MessageResponse.error(HttpStatus.NOT_FOUND,
                            "Deleted costume not found with given ID: " + costumeId));
        }

        return ResponseEntity.ok(MessageResponse.success("Costume permanently deleted", "Costume permanently deleted with ID: " + costumeId));
    }
}
