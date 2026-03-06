package com.bnt.iso.tango.services;

import com.bnt.iso.tango.entity.IsoMessageRequest;
import com.bnt.iso.tango.entity.IsoMessageResponse;
import com.bnt.iso.tango.entity.MtiApiCatalog;
import com.bnt.iso.tango.entity.MtiHistory;
import com.bnt.iso.tango.repository.*;
import com.bnt.iso.tango.util.SharedConstants;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.messaging.MessageChannel;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.*;

/**
 * Implementation of IsoMessageService for handling ISO message
 * requests, responses, and MTI history operations.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class IsoMessageServiceImpl implements IsoMessageService {

    private final IsoMessageResponseRepository responseRepository;
    private final IsoMessageRequestRepository requestRepository;
    private final MtiHistoryRepository mtiHistoryRepository;
    private final MtiApiCatalogRepository mtiApiCatalogRepository;
    private final DataElementRepository dataElementRepository;

    @Qualifier("toL3OutputChannel")
    private final MessageChannel sendToL3Channel;

    // =============================================================
    // 🔹 ISO REQUEST OPERATIONS
    // =============================================================

    @Override
    @Transactional
    public List<IsoMessageRequest> addIsoMessageRequest(Map<String, String> requestBody, String mti) {
        List<IsoMessageRequest> existingRequests = requestRepository.findAllByMti(mti);

        List<IsoMessageRequest> newRequests = new ArrayList<>();
        for (Map.Entry<String, String> entry : requestBody.entrySet()) {
            IsoMessageRequest request = new IsoMessageRequest();
            request.setMti(mti);
            request.setDataElements(entry.getKey());
            request.setFieldValue(entry.getValue());
            newRequests.add(request);
        }
        List<IsoMessageRequest> savedRequests = requestRepository.saveAll(newRequests);

        if (savedRequests.isEmpty()) {
            throw new RuntimeException("New data save failed. Transaction rolled back.");
        }
        requestRepository.deleteAll(existingRequests);

        return savedRequests;
    }

    @Override
    public List<IsoMessageRequest> getAllRequestByMti(String mti) {
        // Use case-insensitive query for H2 compatibility
        List<IsoMessageRequest> allByMti = requestRepository.findAllByMtiIgnoreCase(mti);
        List<IsoMessageRequest> enrichedRequests = new ArrayList<>();

        for (IsoMessageRequest req : allByMti) {
            String description = getDescriptionFromDb(req.getDataElements());
            req.setDescription(description);
            enrichedRequests.add(req);
        }
        return enrichedRequests;
    }

    // =============================================================
    // 🔹 ISO RESPONSE OPERATIONS
    // =============================================================

    @Override
    @Transactional
    public List<IsoMessageResponse> addIsoMessageResponse(Map<String, String> responseBody, String mti) {

        List<IsoMessageResponse> oldResponses = responseRepository.findAllByMti(mti);

        List<IsoMessageResponse> newResponses = new ArrayList<>();
        for (Map.Entry<String, String> entry : responseBody.entrySet()) {
            IsoMessageResponse response = new IsoMessageResponse();
            response.setMti(mti);
            response.setDataElements(entry.getKey());
            response.setFieldValue(entry.getValue());
            newResponses.add(response);
        }

        List<IsoMessageResponse> savedResponses = responseRepository.saveAll(newResponses);

        if (savedResponses.isEmpty()) {
            throw new RuntimeException("Failed to save ISO response data.");
        }
        responseRepository.deleteAll(oldResponses);

        return savedResponses;
    }

    @Override
    public Map<String, String> getResponseByMti(String mti) {
        List<IsoMessageResponse> responses = responseRepository.findAllByMti(mti);
        Map<String, String> responseMap = new LinkedHashMap<>();

        for (IsoMessageResponse resp : responses) {
            responseMap.put(resp.getDataElements(), resp.getFieldValue().trim());
        }

        return responseMap;
    }

    @Override
    public List<IsoMessageResponse> getAllResponseByMti(String mti) {
        // Use case-insensitive query for H2 compatibility
        List<IsoMessageResponse> allByMti = responseRepository.findAllByMtiIgnoreCase(mti);
        List<IsoMessageResponse> enrichedResponses = new ArrayList<>();

        for (IsoMessageResponse response : allByMti) {
            String description = getDescriptionFromDb(response.getDataElements());
            response.setDescription(description);
            enrichedResponses.add(response);
        }

        return enrichedResponses;
    }

    // =============================================================
    // 🔹 MTI HISTORY OPERATIONS
    // =============================================================

    @Override
    public List<MtiHistory> getAllMtiHistoryByMti(String mti) {
        return mtiHistoryRepository.findAllByMti(mti);
    }

    @Override
    public List<MtiHistory> getAllMtiHistoryByTime(String mti) {
        return mtiHistoryRepository.findAllByMtiOrderByCreatedAtDesc(mti);
    }

    @Override
    public List<MtiHistory> getAllMtiHistoryByStatus(String status) {
        return mtiHistoryRepository.findAllByStatusIgnoreCase(status);
    }

    @Override
    public List<MtiHistory> getMtiHistoryByTimeRange(String mti, LocalDateTime start, LocalDateTime end) {
        return mtiHistoryRepository.findAllByMtiAndCreatedAtBetween(mti, start, end);
    }

    @Override
    public List<MtiHistory> getLatestMtiHistory(int limit) {
        int pageSize = Math.max(1, Math.min(limit, 100));
        Pageable pageable = PageRequest.of(0, pageSize);
        return mtiHistoryRepository.findAllByOrderByCreatedAtDesc(pageable);
    }

    @Override
    public void deleteMtiHistory(Long id) {
        mtiHistoryRepository.deleteById(id);
    }

    @Override
    public void updateMtiHistory(Long id, MtiHistory mtiHistory) {
        MtiHistory existing = mtiHistoryRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("MTI History not found with id: " + id));

        if (mtiHistory.getMti() != null)
            existing.setMti(mtiHistory.getMti());
        if (mtiHistory.getRequestJson() != null)
            existing.setRequestJson(mtiHistory.getRequestJson());
        if (mtiHistory.getResponseJson() != null)
            existing.setResponseJson(mtiHistory.getResponseJson());
        if (mtiHistory.getStatus() != null)
            existing.setStatus(mtiHistory.getStatus());

        String targetMti = (mtiHistory.getMti() != null) ? mtiHistory.getMti() : existing.getMti();
        List<MtiHistory> latestList = mtiHistoryRepository.findAllByMtiOrderByCreatedAtDesc(targetMti);
        MtiHistory latest = latestList.isEmpty() ? null : latestList.get(0);

        mtiHistoryRepository.save(existing);

        boolean isUpdatingLatest = latest != null && existing.getId() != null
                && existing.getId().equals(latest.getId());
        if (isUpdatingLatest) {
            try {
                String responseJsonSrc = (mtiHistory.getResponseJson() != null) ? mtiHistory.getResponseJson()
                        : existing.getResponseJson();
                if (responseJsonSrc != null && !responseJsonSrc.isEmpty()) {
                    ObjectMapper mapper = new ObjectMapper();
                    IsoMessageResponse[] responses = mapper.readValue(responseJsonSrc, IsoMessageResponse[].class);
                    Map<String, String> responseMap = new LinkedHashMap<>();
                    for (IsoMessageResponse r : responses) {
                        if (r.getDataElements() != null) {
                            responseMap.put(r.getDataElements(), r.getFieldValue());
                        }
                    }
                    if (!responseMap.isEmpty()) {
                        addIsoMessageResponse(responseMap, targetMti);
                        // Also ensure MTI history changes are persisted in this matching-time case
                        mtiHistoryRepository.save(existing);
                    }
                }
            } catch (Exception ignore) {
            }
        }
    }

    // =============================================================
    // 🔹 MTI API MAPPING (SharedConstants)
    // =============================================================

    @Override
    @Transactional
    public List<MtiApiCatalog> getMtiApis() {
        ensureMtiApiCatalogSeeded();
        List<MtiApiCatalog> catalogs = mtiApiCatalogRepository.findAllByOrderByRequestMtiAscApiNameAsc();

        ObjectMapper mapper = new ObjectMapper();
        for (MtiApiCatalog catalog : catalogs) {
            // Normalize and repair Request JSON
            String reqJson = normalizeJsonField(catalog.getRequestJson(), mapper);
            if (reqJson == null || reqJson.trim().isEmpty() || "[]".equals(reqJson.trim())) {
                String repaired = buildRequestJsonPayload(catalog.getRequestMti());
                if (repaired != null && !repaired.trim().isEmpty() && !"[]".equals(repaired.trim())) {
                    reqJson = repaired;
                }
            }
            catalog.setRequestJson(reqJson);

            // Normalize and repair Response JSON
            String resJson = normalizeJsonField(catalog.getResponseJson(), mapper);
            if (resJson == null || resJson.trim().isEmpty() || "[]".equals(resJson.trim())) {
                String repaired = buildResponseJsonPayload(catalog.getResponseMti());
                if (repaired != null && !repaired.trim().isEmpty() && !"[]".equals(repaired.trim())) {
                    resJson = repaired;
                }
            }
            catalog.setResponseJson(resJson);
        }

        return catalogs;
    }

    /**
     * Normalizes JSON field by parsing and re-serializing to ensure it's valid
     * JSON.
     * Prevents double-encoding issues after H2 migration.
     */
    private String normalizeJsonField(String jsonString, ObjectMapper mapper) {
        if (jsonString == null || jsonString.trim().isEmpty() || "[]".equals(jsonString.trim())) {
            return "[]";
        }

        String trimmed = jsonString.trim();

        try {
            // First, try to parse as-is
            Object parsed = mapper.readValue(trimmed, Object.class);

            // If it's a string (double-encoded), parse again
            if (parsed instanceof String) {
                String innerJson = (String) parsed;
                try {
                    Object innerParsed = mapper.readValue(innerJson, Object.class);
                    // Successfully parsed double-encoded JSON, return normalized
                    return mapper.writerWithDefaultPrettyPrinter().writeValueAsString(innerParsed);
                } catch (Exception innerEx) {
                    // Inner string is not valid JSON
                    log.warn("Inner JSON string is not valid JSON.");
                }
            } else {
                // It's already valid JSON (array or object)
                return mapper.writerWithDefaultPrettyPrinter().writeValueAsString(parsed);
            }
        } catch (Exception e) {
            // Fallthrough to attempt cleanup
        }

        // Attempt to clean escaped quotes (common in dirty SQL dumps)
        try {
            String cleaned = trimmed.replace("\\\"", "\"");
            Object parsed = mapper.readValue(cleaned, Object.class);
            return mapper.writerWithDefaultPrettyPrinter().writeValueAsString(parsed);
        } catch (Exception e) {
            // Failed to parse, will return [] to trigger rehydration
        }

        // If all parsing fails, return "[]" to trigger rehydration from message tables
        return "[]";
    }

    @Override
    @Transactional
    public MtiApiCatalog createOrUpdateMtiApi(MtiApiCatalog payload) {
        if (payload == null) {
            throw new IllegalArgumentException("Payload cannot be null");
        }

        String apiName = nullSafe(payload.getApiName()).trim();
        String requestMti = nullSafe(payload.getRequestMti()).trim();
        if (apiName.isEmpty()) {
            throw new IllegalArgumentException("API name is required");
        }
        if (requestMti.length() != 4) {
            throw new IllegalArgumentException("Request MTI must be 4 characters");
        }

        String responseMti = nullSafe(payload.getResponseMti()).trim();
        if (responseMti.isEmpty()) {
            responseMti = getResponseMTI(requestMti);
        }

        String requestJson = sanitizeJson(payload.getRequestJson());
        String responseJson = sanitizeJson(payload.getResponseJson());

        if (payload.getId() != null) {
            MtiApiCatalog existing = mtiApiCatalogRepository.findById(payload.getId())
                    .orElseThrow(() -> new IllegalArgumentException("MTI API not found: " + payload.getId()));
            existing.setApiName(apiName);
            existing.setRequestMti(requestMti);
            existing.setRequestJson(requestJson);
            existing.setResponseMti(responseMti);
            existing.setResponseJson(responseJson);
            return mtiApiCatalogRepository.save(existing);
        }

        MtiApiCatalog created = MtiApiCatalog.builder()
                .apiName(apiName)
                .requestMti(requestMti)
                .requestJson(requestJson)
                .responseMti(responseMti)
                .responseJson(responseJson)
                .build();
        return mtiApiCatalogRepository.save(created);
    }

    @Override
    @Transactional
    public MtiApiCatalog updateMtiApiById(Long id, MtiApiCatalog payload) {
        if (id == null) {
            throw new IllegalArgumentException("ID cannot be null");
        }
        if (payload == null) {
            throw new IllegalArgumentException("Payload cannot be null");
        }

        MtiApiCatalog existing = mtiApiCatalogRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("MTI API not found with ID: " + id));

        // Update only the fields that are provided (partial update)
        if (payload.getApiName() != null && !payload.getApiName().trim().isEmpty()) {
            existing.setApiName(payload.getApiName().trim());
        }
        if (payload.getRequestMti() != null && !payload.getRequestMti().trim().isEmpty()) {
            existing.setRequestMti(payload.getRequestMti().trim());
        }
        if (payload.getRequestJson() != null) {
            existing.setRequestJson(sanitizeJson(payload.getRequestJson()));
        }
        if (payload.getResponseMti() != null && !payload.getResponseMti().trim().isEmpty()) {
            existing.setResponseMti(payload.getResponseMti().trim());
        }
        if (payload.getResponseJson() != null) {
            existing.setResponseJson(sanitizeJson(payload.getResponseJson()));
        }

        return mtiApiCatalogRepository.save(existing);
    }

    // =============================================================
    // 🔹 UTILITY METHODS
    // =============================================================

    private String nullSafe(Object value) {
        return value == null ? "" : value.toString();
    }

    private void ensureMtiApiCatalogSeeded() {
        if (mtiApiCatalogRepository.count() > 0) {
            return;
        }

        List<MtiApiCatalog> seedData = new ArrayList<>();
        for (Map.Entry<String, List<String>> entry : SharedConstants.MTI_API.entrySet()) {
            String mti = entry.getKey();
            String responseMti = getResponseMTI(mti);
            String requestJson = buildRequestJsonPayload(mti);
            String responseJson = buildResponseJsonPayload(responseMti);

            for (String apiName : entry.getValue()) {
                seedData.add(MtiApiCatalog.builder()
                        .apiName(apiName)
                        .requestMti(mti)
                        .requestJson(requestJson)
                        .responseMti(responseMti)
                        .responseJson(responseJson)
                        .build());
            }
        }

        if (!seedData.isEmpty()) {
            mtiApiCatalogRepository.saveAll(seedData);
        }
    }

    private String buildRequestJsonPayload(String mti) {
        // Use case-insensitive query for H2 compatibility
        List<IsoMessageRequest> requests = requestRepository.findAllByMtiIgnoreCase(mti);
        StringJoiner joiner = new StringJoiner(",", "[", "]");
        for (IsoMessageRequest req : requests) {
            String dataElement = nullSafe(req.getDataElements());
            String normalizedDE = dataElement.startsWith("DE") ? dataElement : "DE" + dataElement;
            String description = SharedConstants.FIELD_DESCRIPTIONS.getOrDefault(normalizedDE, "Unknown Field");
            joiner.add(String.format("""
                    { "mti": "%s", "dataElements": "%s", "description": "%s", "fieldValue": "%s" }
                    """, nullSafe(req.getMti()), dataElement, description, nullSafe(req.getFieldValue())));
        }
        return joiner.toString();
    }

    private String buildResponseJsonPayload(String responseMti) {
        if (responseMti == null || responseMti.isEmpty()) {
            return "[]";
        }
        // Use case-insensitive query for H2 compatibility
        List<IsoMessageResponse> responses = responseRepository.findAllByMtiIgnoreCase(responseMti);
        StringJoiner joiner = new StringJoiner(",", "[", "]");
        for (IsoMessageResponse res : responses) {
            String dataElement = nullSafe(res.getDataElements());
            String normalizedDE = dataElement.startsWith("DE") ? dataElement : "DE" + dataElement;
            String description = SharedConstants.FIELD_DESCRIPTIONS.getOrDefault(normalizedDE, "Unknown Field");
            joiner.add(String.format("""
                    { "mti": "%s", "dataElements": "%s", "description": "%s", "fieldValue": "%s" }
                    """, nullSafe(res.getMti()), dataElement, description, nullSafe(res.getFieldValue())));
        }
        return joiner.toString();
    }

    private String sanitizeJson(String json) {
        if (json == null || json.isBlank()) {
            return "";
        }
        try {
            ObjectMapper mapper = new ObjectMapper();
            Object parsed = mapper.readValue(json, Object.class);

            // If it's a string (double-encoded), parse again
            if (parsed instanceof String) {
                String innerJson = (String) parsed;
                parsed = mapper.readValue(innerJson, Object.class);
            }

            return mapper.writerWithDefaultPrettyPrinter().writeValueAsString(parsed);
        } catch (Exception ex) {
            return json.trim();
        }
    }

    private String getDescriptionFromDb(String dataElements) {
        try {
            String code = (dataElements != null && dataElements.startsWith("DE"))
                    ? dataElements
                    : "DE" + dataElements;
            return dataElementRepository.findByCode(code)
                    .map(de -> nullSafe(de.getDescription()))
                    .orElse(SharedConstants.FIELD_DESCRIPTIONS.getOrDefault(code, "No name"));
        } catch (Exception ex) {
            String code = "DE" + nullSafe(dataElements);
            return SharedConstants.FIELD_DESCRIPTIONS.getOrDefault(code, "No name");
        }
    }

    private String getResponseMTI(String requestMTI) {
        if (requestMTI == null || requestMTI.length() != 4)
            return "9999";
        char[] mtiChars = requestMTI.toCharArray();
        mtiChars[2] += 1; // e.g., 0100 -> 0110
        return new String(mtiChars);
    }
}
