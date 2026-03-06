package com.bnt.dataclient.service;

import com.bnt.dataclient.constant.CommonConstant;
import com.bnt.dataclient.dto.DatabaseSyncUpDto;
import com.bnt.dataclient.dto.DeviceSyncDto;
import com.bnt.dataclient.dto.LocationSyncDto;
import com.bnt.dataclient.dto.TerminalVendorDto;
import com.bnt.dataclient.entity.HsmDevice;
import com.bnt.dataclient.entity.HsmInstitute;
import com.bnt.dataclient.entity.HsmManufacturer;
import com.bnt.dataclient.repository.HsmDeviceRepository;
import com.bnt.dataclient.repository.HsmInstituteRepository;
import com.bnt.dataclient.repository.HsmManufacturerRepository;

import lombok.Getter;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.math.BigInteger;
import java.sql.Timestamp;
import java.util.*;

@Slf4j
@Service
@RequiredArgsConstructor
public class HSMServiceImpl {

    private static final String MANUFACTURER = "Manufacturer ";

    private static final String HSM_DEVICE = "HSM Device ";

    private static final String COUNT = "Count ";

    private static final String PROCESSED = "processed ";

    private static final String LINE_SEPARATOR = "line.separator";

    private static final String IS_INPROCESS = " is inprocess";

    private static final String HSM_MERCHANT = "HSM Merchant ";

    private final HsmInstituteRepository hsmInstituteRepository;
    private final HsmDeviceRepository hsmDeviceRepository;
    private final HsmManufacturerRepository hsmManufacturerRepository;

    @Value("${device.code}")
    private String deviceCode;

    @Value("${status.code}")
    private String statusCode;

    @Getter
    private StringBuilder successData;

    @Getter
    private StringBuilder failedData;

    public Map<String, String> execute(DatabaseSyncUpDto databaseSyncUpDto) {

        successData = new StringBuilder();
        failedData = new StringBuilder();

        if (databaseSyncUpDto.getLocation() != null) {
            saveMerchant(databaseSyncUpDto.getLocation());
        }

        if (databaseSyncUpDto.getDevice() != null) {
            saveDevice(databaseSyncUpDto.getDevice());
        }

        if (databaseSyncUpDto.getTerminalVendorDto() != null) {
            saveManufacturer(databaseSyncUpDto.getTerminalVendorDto());
        }

        Map<String, String> map = new HashMap<>();
        map.put(CommonConstant.SUCCESS, successData.toString());
        map.put(CommonConstant.ERROR, failedData.toString());

        return map;
    }

    private void saveMerchant(List<LocationSyncDto> institution) {
        try {
            StringJoiner persistValue = new StringJoiner(", ", "[", "]");
            institution.forEach(value -> {
                log.info(HSM_MERCHANT + value.getId() + IS_INPROCESS);
                HsmInstitute entity = new HsmInstitute();
                entity.setId(value.getId());
                entity.setInstitutionId(value.getCode());
                entity.setAddress(value.getLocationDetail().getAddress1().concat(CommonConstant.COMMA_SPACE)
                        .concat(value.getLocationDetail().getAddress2() == null ? ""
                                : value.getLocationDetail().getAddress2()));

                String code = value.getLocationDetail().getCountryCode();
                if (code == null) {
                    code = "ZFA";
                } else{
                    entity.setCountry(code);
                }
                entity.setZipcode(value.getLocationDetail().getZip());
                entity.setName(value.getName());
                entity.setStatus(getStatusCode(value.getLocked(), value.getDeleted()));
                entity.setCreatedBy(getCreatedBy());
                entity.setCreatedOn(getCurrentTime());
                entity.setUpdatedBy(getCreatedBy());
                entity.setUpdatedOn(getCurrentTime());
                hsmInstituteRepository.saveAndFlush(entity);
                log.info(HSM_MERCHANT + value.getId() + PROCESSED);
            });

            persistValue.add(COUNT + String.valueOf(institution.size()));
            successData.append(HSM_MERCHANT).append(persistValue).append(System.getProperty(LINE_SEPARATOR));
        } catch (Exception e) {
            log.error("HSM Merchant not persist" + e);
            e.printStackTrace();
            failedData.append("Institution :").append(e).append(System.getProperty(LINE_SEPARATOR));
        }
    }

    private void saveDevice(List<DeviceSyncDto> institution) {
        try {
            StringJoiner persistValue = new StringJoiner(", ", "[", "]");
            institution.forEach(value -> {
                log.info(HSM_DEVICE + value.getId() + IS_INPROCESS);
                HsmDevice entity = new HsmDevice();
                entity.setId(value.getId());
                entity.setStoreId(null);
                entity.setDeviceId(value.getCode());

                Integer code = convertDeviceCode().get(value.getDeviceType());
                if (code == null) {
                    entity.setDeviceType(19);
                } else {
                    entity.setDeviceType(code);
                }

                if (value.getTerminal() != null) {
                    entity.setEppSerialNumber(value.getTerminal().getEppSerialNumber());
                    entity.setMacId(value.getTerminal().getMacAddress());
                    entity.setManufacturerId(value.getTerminal().getTerminalModel().getVendor().getId());
                } else {
                    entity.setEppSerialNumber(CommonConstant.NA);
                    entity.setMacId(CommonConstant.NA);
                    entity.setManufacturerId(null);
                }

                entity.setRklFlag(value.isRklFlag());
                entity.setManufacturer(CommonConstant.NA);
                entity.setFirmware(CommonConstant.NA);

                entity.setInstitutionId(value.getLocationId());
                entity.setStatus(getStatusCode(value.getLocked(), value.getDeleted()));
                entity.setCreatedBy(getCreatedBy());
                entity.setCreatedOn(getCurrentTime());
                entity.setUpdatedBy(getCreatedBy());
                entity.setUpdatedOn(getCurrentTime());
                hsmDeviceRepository.saveAndFlush(entity);
                log.info(HSM_DEVICE + value.getId() + PROCESSED);
            });
            persistValue.add(COUNT + String.valueOf(institution.size()));
            successData.append(HSM_DEVICE).append(persistValue).append(System.getProperty(LINE_SEPARATOR));
        } catch (Exception e) {
            log.error("HSM Device not persist"+ e);
            e.printStackTrace();
            failedData.append(HSM_DEVICE).append(e).append(System.getProperty(LINE_SEPARATOR));
        }
    }

    private void saveManufacturer(List<TerminalVendorDto> institution) {
        try {
            StringJoiner persistValue = new StringJoiner(", ", "[", "]");
            institution.forEach(value -> {
                log.info(MANUFACTURER + value.getId() + IS_INPROCESS);
                HsmManufacturer entity = new HsmManufacturer();
                entity.setId(value.getId());
                entity.setManufacturerId(value.getName());
                entity.setName(value.getName());
                entity.setAddress(CommonConstant.NA);
                entity.setCountry(CommonConstant.NA);
                entity.setZipcode(CommonConstant.NA);
                entity.setStatus(getStatusCodeMac(value.getStatus(), value.getDeleted()));
                entity.setCreatedBy(getCreatedBy());
                entity.setCreatedOn(getCurrentTime());
                entity.setUpdatedBy(getCreatedBy());
                entity.setUpdatedOn(getCurrentTime());
                hsmManufacturerRepository.saveAndFlush(entity);
                log.info(MANUFACTURER + value.getId() + PROCESSED);
            });

            persistValue.add(COUNT + String.valueOf(institution.size()));
            successData.append(MANUFACTURER).append(persistValue).append(System.getProperty(LINE_SEPARATOR));
        } catch (Exception e) {
            log.error("Manufacturer not persist" + e);
            e.printStackTrace();
            failedData.append(MANUFACTURER).append(e).append(System.getProperty(LINE_SEPARATOR));
        }
    }


    private Integer convertBigIntToInt(BigInteger value) {
        return value != null ? value.intValue() : null;
    }

    public Timestamp getCurrentTime() {
        return new Timestamp(new Date().getTime());
    }

    private Integer getCreatedBy() {
        return 1;
    }

    private Map<Integer, Integer> convertDeviceCode() {
        Map<Integer, Integer> code = new HashMap<>();
        String[] value = deviceCode.split(",");
        for (String cValue : value) {
                String c = cValue.substring(0, cValue.lastIndexOf("#"));
        String[] dCode = c.split(":");
        code.put(Integer.valueOf(dCode[0]), Integer.valueOf(dCode[1]));
    }
        return code;
    }

    private Integer getStatusCode(Character status, Character deleted) {
        if (deleted.equals('1')) {
            return 9;
        }
        if (status.equals('0')) {
            return 1;
        }
        else
            return 2;
    }

    private Integer getStatusCodeMac(Integer status, Integer deleted) {
        if (deleted == 1) {
            return 9;
        }
        if (status == 0) {
            return 1;
        }
        else
            return 2;
    }
}
