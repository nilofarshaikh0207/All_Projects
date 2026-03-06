package com.bnt.dataclient.atm.service;

import com.bnt.dataclient.atm.dto.*;
import com.bnt.dataclient.atm.entity.*;
import com.bnt.dataclient.atm.repository.*;
import com.bnt.dataclient.atm.repository.TerminalvendorRepository;
import com.bnt.dataclient.dto.*;
import com.bnt.dataclient.entity.TerminalAddressDetail;

import jakarta.transaction.Transactional;
import lombok.Getter;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.math.BigInteger;
import java.security.SecureRandom;
import java.sql.Timestamp;
import java.util.*;
import java.util.Currency;

@Slf4j
@Service
@RequiredArgsConstructor
public class AtmServiceImpl {

    private final RegionRepository regionRepository;
    private final CurrencyAtmRepository currencyRepository;
    private final CountryAtmRepository countryRepository;
    private final InstitutiongroupRepository institutiongroupRepository;
    private final InstitutionAtmRepository institutionRepository;
    private final AddressRepository addressRepository;
    private final OptionsRepository optionsRepository;
    private final LocationAtmRepository locationRepository;
    private final TerminalTypeAtmRepository terminalTypeRepository;
    private final TerminalvendorRepository terminalvendorRepository;
    private final TerminalmodelRepository terminalmodelRepository;
    private final TerminalsitingRepository terminalSitingRepository;
    private final TerminalTagRepository terminalTagRepository;
    private final TagRepository tagRepository;
    private final TerminalAtmRepository terminalRepository;
    private final TerminalPatchRepository terminalPatchRepository;
    private final KeyTableRepository keyTableRepository;
    private final CashDeviceRepository cashDeviceRepository;
    private final ChequeDepositoryRepository chequeDepositoryRepository;

    @Getter
    private StringBuilder successData;

    @Getter
    private StringBuilder failedData;

    public BigInteger maxId;

    public BigInteger optionId;

    private Timestamp currentdate = null;

    @Transactional
    public void execute(DatabaseSyncUpDto databaseSyncUpDto) {

        maxId = getMaxAddressId();
        optionId = getMaxOptionId();
        currentdate = getCurrentTime1();
        successData = new StringBuilder();
        failedData = new StringBuilder();

        if (databaseSyncUpDto.getRegion() != null) {
            saveRegion(databaseSyncUpDto.getRegion());
        }

        if (databaseSyncUpDto.getCurrency() != null) {
            saveCurrency(databaseSyncUpDto.getCurrency());
        }

        if (databaseSyncUpDto.getCountry() != null) {
            saveCountry(databaseSyncUpDto.getCountry());
        }

        if (databaseSyncUpDto.getMerchantins() != null) {
            saveMerchantGroup(databaseSyncUpDto.getMerchantins());
        }

        if (databaseSyncUpDto.getAtmMerchant() != null) {
            saveMerchant(databaseSyncUpDto.getAtmMerchant());
        }

        if (databaseSyncUpDto.getLocation() != null) {
            saveLocation(databaseSyncUpDto.getLocation());
        }

        if (databaseSyncUpDto.getTerminalTypeDto() != null) {
            saveDeviceType(databaseSyncUpDto.getTerminalTypeDto());
        }

        if (databaseSyncUpDto.getTerminalSitingDto() != null) {
            saveTerminalSitingConfiguration(databaseSyncUpDto.getTerminalSitingDto());
        }

        if (databaseSyncUpDto.getTerminalVendorDto() != null) {
            saveTerminalVendorConfiguration(databaseSyncUpDto.getTerminalVendorDto());
        }

        if (databaseSyncUpDto.getTerminalModelDto() != null) {
            saveTerminalModelConfiguration(databaseSyncUpDto.getTerminalModelDto());
        }

        if (databaseSyncUpDto.getDevice() != null) {
            saveDevice(databaseSyncUpDto.getDevice());
        }

        // Code commented as it is not present in BNT ATM SERVER
        /*
        if (databaseSyncUpDto.getTag() != null) {
            saveTag(databaseSyncUpDto.getTag());
        }

        if (databaseSyncUpDto.getTerminalTag() != null) {
            saveTerminalTag(databaseSyncUpDto.getTerminalTag());
        }*/
    }

    // -------------------------- REGION --------------------------

    private void saveRegion(List<RegionDto> regionDto) {
        try {
            StringJoiner persistValue = new StringJoiner("[", ",", "]");
            regionDto.forEach(value -> {
                Region entity = new Region();
                log.info("Region : " + value.getId() + " is inprocess");
                entity.setId(convertIntToBigInt(value.getId()));
                entity.setDeleted(convertCharToBoolean(value.getDeleted()));
                entity.setCreatedby(getCreatedBy());
                entity.setCreatedon(getCurrentTime());
                entity.setUserchange(getCreatedBy());
                entity.setTimestampchange(getCurrentTime());
                entity.setName(value.getName());
                regionRepository.saveAndFlush(entity);
                log.info("Region : " + value.getId() + " processed");
            });
            persistValue.add("Count : " + String.valueOf(regionDto.size()));
            successData.append("Region :").append(persistValue).append(System.getProperty("line.separator"));
        } catch (Exception e) {
            log.error("Region not persist " + e);
            e.printStackTrace();
            failedData.append("Region :").append(e).append(System.getProperty("line.separator"));
        }
    }

    // -------------------------- CURRENCY --------------------------

    private String getCurrencySymbol(String code) {
        try {
            Currency cur1 = Currency.getInstance(code);
            String symbol = cur1.getSymbol();
            return symbol;
        } catch (Exception e) {
            return null;
        }
    }

    private void saveCurrency(List<CurrencySyncDto> merchantGroupList) {
        try {
            StringJoiner persistValue = new StringJoiner("[", ",", "]");
            merchantGroupList.forEach(value -> {
                CurrencyAtm entity = new CurrencyAtm();
                log.info("Currency : " + value.getId() + " is inprocess");
                entity.setExponent(1);
                entity.setCurrencydescr(value.getCurrencyName());
                entity.setCurrencysymbol(getCurrencySymbol(value.getCode()));
                entity.setDeleted(convertCharToBoolean(value.getDeleted()));
                entity.setIso4217alpha(value.getCode());
                entity.setIso4217num(value.getIsoCode());
                entity.setId(convertIntToBigInt(value.getId()));
                entity.setCreatedby(getCreatedBy());
                entity.setCreatedon(getCurrentTime());
                entity.setUserchange(getCreatedBy());
                entity.setTimestampchange(getCurrentTime());
                currencyRepository.saveAndFlush(entity);
                log.info("Currency : " + value.getId() + " processed");
            });
            persistValue.add("Count : " + String.valueOf(merchantGroupList.size()));
            successData.append("Currency :").append(persistValue).append(System.getProperty("line.separator"));
        } catch (Exception e) {
            log.error("Currency not persist " + e);
            e.printStackTrace();
            failedData.append("Currency :").append(e).append(System.getProperty("line.separator"));
        }
    }

    // -------------------------- COUNTRY --------------------------

    private void saveCountry(List<CountrySyncDto> merchantGroupList) {
        try {
            StringJoiner persistValue = new StringJoiner("[", ",", "]");
            merchantGroupList.forEach(value -> {
                CountryAtm entity = new CountryAtm();
                log.info("Country : " + value.getId() + " is inprocess");
                entity.setName(value.getCountryName());
                entity.setCode(value.getCode());
                entity.setId(convertIntToBigInt(value.getId()));
                entity.setCreatedby(getCreatedBy());
                entity.setCreatedon(getCurrentTime());
                entity.setUserchange(getCreatedBy());
                entity.setTimestampchange(getCurrentTime());
                entity.setDeleted(false);
                countryRepository.saveAndFlush(entity);
                log.info("Country : " + value.getId() + " processed");
            });
            persistValue.add("Count : " + String.valueOf(merchantGroupList.size()));
            successData.append("Country :").append(persistValue).append(System.getProperty("line.separator"));
        } catch (Exception e) {
            log.error("Country not persist " + e);
            e.printStackTrace();
            failedData.append("Country :").append(e).append(System.getProperty("line.separator"));
        }
    }

    // -------------------------- MERCHANT GROUP --------------------------

    private BigInteger getMaxOptionId() {
        BigInteger max = optionsRepository.max();
        return max == null ? convertIntToBigInt(0) : max;
    }

    private void saveMerchantGroup(List<MerchantGroupSyncDto> merchantGroupList) {
        try {
            StringJoiner persistValue = new StringJoiner("[", ",", "]");
            merchantGroupList.forEach(value -> {
                Institutiongroup entity = institutiongroupRepository
                        .findById(value.getId())
                        .orElse(new Institutiongroup());
                log.info("MerchantGroup : " + value.getId() + " is inprocess");
                if (entity.getId() == null) {
                    BigInteger addressId = maxId.add(BigInteger.ONE);
                    maxId = addressId;
                    saveAddressDetail(value.getMerchantInstitutionDetail(), addressId,
                            convertCharToBoolean(value.getDeleted()));
                    entity.setAddress(addressId);
                } else {
                    BigInteger addressId = entity.getAddress();
                    saveAddressDetail(value.getMerchantInstitutionDetail(), addressId,
                            convertCharToBoolean(value.getDeleted()));
                    entity.setAddress(addressId);
                }

                entity.setCode(value.getCode());
                entity.setDescription(value.getDescription());
                entity.setName(value.getName());
                entity.setDeleted(convertCharToBoolean(value.getDeleted()));
                entity.setId(convertIntToBigInt(value.getId()));
                entity.setCreatedby(getCreatedBy());
                entity.setCreatedon(getCurrentTime());
                entity.setUserchange(getCreatedBy());
                entity.setTimestampchange(getCurrentTime());
                institutiongroupRepository.saveAndFlush(entity);
                log.info("MerchantGroup : " + value.getId() + " processed");
            });
            persistValue.add("Count : " + String.valueOf(merchantGroupList.size()));
            successData.append("MerchantGroup :").append(persistValue).append(System.getProperty("line.separator"));
        } catch (Exception e) {
            log.error("MerchantGroup not persist " + e);
            e.printStackTrace();
            failedData.append("MerchantGroup :").append(e).append(System.getProperty("line.separator"));
        }
    }

    // -------------------------- MERCHANT (INSTITUTION) --------------------------

    private void saveMerchant(List<AtmMerchantDto> merchantGroupList) {
        try {
            StringJoiner persistValue = new StringJoiner("[", ",", "]");
            merchantGroupList.forEach(value -> {
                InstitutionAtm entity = institutionRepository
                        .findById(value.getId())
                        .orElse(new InstitutionAtm());
                log.info("Merchant : " + value.getId() + " is inprocess");
                if (entity.getId() == null) {
                    BigInteger addressId = maxId.add(BigInteger.ONE);
                    maxId = addressId;
                    saveAddressDetail(value.getAddressDetail(), addressId, convertCharToBoolean(value.getDeleted()));
                    entity.setAddress(addressId);

                    BigInteger optId1 = optionId.add(BigInteger.ONE);
                    optionId = optId1;
                    saveOption(value.getAtmOption(), optId1, convertCharToBoolean(value.getDeleted()));
                    entity.setOptions(optId1);
                } else {
                    BigInteger addressId = entity.getAddress();
                    saveAddressDetail(value.getAddressDetail(), addressId, convertCharToBoolean(value.getDeleted()));
                    entity.setAddress(addressId);

                    BigInteger optId1 = entity.getOptions();
                    saveOption(value.getAtmOption(), optId1, convertCharToBoolean(value.getDeleted()));
                    entity.setOptions(optId1);
                }

                entity.setName(value.getName());
                entity.setCode(value.getCode());
                entity.setDescription(value.getDescription());
                entity.setInheritaddress(null);
                entity.setGroupId(convertIntToBigInt(value.getMerchantInstitution()));
                entity.setMasterkeyexpirytimeunit(value.getAtmOption().getMasterKeyExpiryTimeUnit());
                entity.setMasterkeyexpiryvalue(value.getAtmOption().getMasterKeyExpiryValue());
                entity.setPinkeyexpiryperiod(value.getAtmOption().getPinkeyExpiryPeriod());
                entity.setPinkeyexpirytimeunit(value.getAtmOption().getPinkeyExpiryTimeUnit());
                entity.setDeleted(convertCharToBoolean(value.getDeleted()));
                entity.setPinkeyexpirytimeunit(value.getAtmOption().getPinkeyExpiryTimeUnit());
                entity.setDeleted(convertCharToBoolean(value.getDeleted()));
                entity.setId(convertIntToBigInt(value.getId()));
                entity.setCreatedby(getCreatedBy());
                entity.setCreatedon(getCurrentTime());
                entity.setUserchange(getCreatedBy());
                entity.setTimestampchange(getCurrentTime());
                institutionRepository.saveAndFlush(entity);
                log.info("Merchant : " + value.getId() + " processed");
            });
            persistValue.add("Count : " + String.valueOf(merchantGroupList.size()));
            successData.append("Merchant :").append(persistValue).append(System.getProperty("line.separator"));
        } catch (Exception e) {
            log.error("Merchant not persist " + e);
            e.printStackTrace();
            failedData.append("Merchant :").append(e).append(System.getProperty("line.separator"));
        }
    }

    // -------------------------- LOCATION --------------------------

    private void saveLocation(List<LocationSyncDto> merchantGroupList) {
        try {
            StringJoiner persistValue = new StringJoiner("[", ",", "]");
            merchantGroupList.forEach(value -> {
                log.info("LocationSyncDto Value : " + value.toString());
                LocationAtm entity = locationRepository.findById(value.getId())
                        .orElse(new LocationAtm());
                log.info("Location : " + value.getId() + " is inprocess");
                if (entity.getId() == null) {
                    BigInteger addressId = maxId.add(BigInteger.ONE);
                    maxId = addressId;
                    saveAddressDetail(value.getLocationDetail(), addressId, convertCharToBoolean(value.getDeleted()));
                    entity.setAddress(addressId);
                } else {
                    BigInteger addressId = entity.getAddress();
                    saveAddressDetail(value.getLocationDetail(), addressId, convertCharToBoolean(value.getDeleted()));
                    entity.setAddress(addressId);
                }

                entity.setDescription(value.getDescription());
                entity.setInstitutionid(convertIntToBigInt(value.getMerchantId()));
                entity.setRegionId(convertIntToBigInt(value.getRegion()));
                entity.setLocationCode(value.getCode());
                entity.setLocationname(value.getName());
                if (value.getParentLocationId() == null) {
                    entity.setParLocationId(null);
                } else {
                    entity.setParLocationId(convertIntToBigInt(value.getParentLocationId()));
                }
                entity.setSublocation(value.isSubLocation());
                entity.setDeleted(convertCharToBoolean(value.getDeleted()));
                entity.setId(convertIntToBigInt(value.getId()));
                entity.setCreatedby(getCreatedBy());
                entity.setCreatedon(getCurrentTime());
                entity.setUserchange(getCreatedBy());
                entity.setTimestampchange(getCurrentTime());

                log.info("Location Entity : " + entity);
                locationRepository.saveAndFlush(entity);
                log.info("Location : " + value.getId() + " processed");
            });
            persistValue.add("Count : " + String.valueOf(merchantGroupList.size()));
            successData.append("Location :").append(persistValue).append(System.getProperty("line.separator"));
        } catch (Exception e) {
            log.error("Location not persist " + e);
            e.printStackTrace();
            failedData.append("Location :").append(e).append(System.getProperty("line.separator"));
        }
    }

    // -------------------------- TERMINAL TYPE --------------------------

    private void saveDeviceType(List<TerminalTypeDto> deviceTypeSyncDto) {
        try {
            StringJoiner persistValue = new StringJoiner("[", ",", "]");
            deviceTypeSyncDto.forEach(value -> {
                TerminalTypeAtm entity = new TerminalTypeAtm();
                log.info("DeviceType : " + value.getId() + " is inprocess");
                entity.setId(convertIntToBigInt(value.getId()));
                entity.setType(value.getType());
                entity.setDeleted(convertIntegerToBoolean(value.getDeleted()));
                entity.setStatus(convertIntegerToBoolean(value.getStatus()));
                entity.setCreatedby(getCreatedBy());
                entity.setCreatedon(getCurrentTime());
                entity.setUserchange(getCreatedBy());
                entity.setTimestampchange(getCurrentTime());
                terminalTypeRepository.saveAndFlush(entity);
                log.info("DeviceType : " + value.getId() + " processed");
            });
            persistValue.add("Count : " + String.valueOf(deviceTypeSyncDto.size()));
            successData.append("DeviceType :").append(persistValue).append(System.getProperty("line.separator"));
        } catch (Exception e) {
            log.error("DeviceType not persist " + e);
            e.printStackTrace();
            failedData.append("DeviceType :").append(e).append(System.getProperty("line.separator"));
        }
    }

    // -------------------------- TERMINAL VENDOR --------------------------

    private void saveTerminalVendorConfiguration(List<TerminalVendorDto> terminalVendorDto) {
        try {
            StringJoiner persistValue = new StringJoiner("[", ",", "]");
            terminalVendorDto.forEach(value -> {
                Terminalvendor entity = new Terminalvendor();
                log.info("Terminal vendor : " + value.getId() + " is inprocess");
                entity.setName(value.getName());
                entity.setDeleted(convertIntegerToBoolean(value.getDeleted()));
                entity.setId(convertIntToBigInt(value.getId()));
                entity.setCreatedby(getCreatedBy());
                entity.setCreatedon(getCurrentTime());
                entity.setUserchange(getCreatedBy());
                entity.setTimestampchange(getCurrentTime());
                entity.setStatus(convertIntegerToBoolean(value.getStatus()));
                terminalvendorRepository.saveAndFlush(entity);
                log.info("Terminal vendor : " + value.getId() + " processed");
            });
            persistValue.add("Count : " + String.valueOf(terminalVendorDto.size()));
            successData.append("Terminal vendor :")
                    .append(persistValue)
                    .append(System.getProperty("line.separator"));
        } catch (Exception e) {
            log.error("Terminal vendor not persist " + e);
            e.printStackTrace();
            failedData.append("Terminal vendor :").append(e).append(System.getProperty("line.separator"));
        }
    }

    // -------------------------- TERMINAL MODEL --------------------------

    private void saveTerminalModelConfiguration(List<TerminalModelAtmDto> terminalModelDto) {
        try {
            StringJoiner persistValue = new StringJoiner("[", ",", "]");
            terminalModelDto.forEach(value -> {
                Terminalmodel entity = new Terminalmodel();
                log.info("Terminal model : " + value.getId() + " is inprocess");
                entity.setModelname(value.getModelname());
                entity.setSitingid(convertIntToBigInt(value.getSiting()));
                entity.setTypeid(convertIntToBigInt(value.getType()));
                entity.setVendorid(convertIntToBigInt(value.getVendor()));
                entity.setDeleted(convertIntegerToBoolean(value.getDeleted()));
                entity.setId(convertIntToBigInt(value.getId()));
                entity.setCreatedby(getCreatedBy());
                entity.setCreatedon(getCurrentTime());
                entity.setUserchange(getCreatedBy());
                entity.setStatus(convertIntegerToBoolean(value.getStatus()));
                entity.setTimestampchange(getCurrentTime());
                terminalmodelRepository.saveAndFlush(entity);
                log.info("Terminal model : " + value.getId() + " processed");
            });
            persistValue.add("Count : " + String.valueOf(terminalModelDto.size()));
            successData.append("Terminal model :")
                    .append(persistValue)
                    .append(System.getProperty("line.separator"));
        } catch (Exception e) {
            log.error("Terminal model not persist " + e);
            e.printStackTrace();
            failedData.append("Terminal model :").append(e).append(System.getProperty("line.separator"));
        }
    }

    // -------------------------- TERMINAL SITING --------------------------

    private void saveTerminalSitingConfiguration(List<TerminalSitingDto> terminalSitingDto) {
        try {
            StringJoiner persistValue = new StringJoiner("[", ",", "]");
            terminalSitingDto.forEach(value -> {
                Terminalsiting entity = new Terminalsiting();
                log.info("Terminal siting : " + value.getId() + " is inprocess");
                entity.setName(value.getName());
                entity.setId(convertIntToBigInt(value.getId()));
                entity.setDeleted(convertIntegerToBoolean(value.getDeleted()));
                entity.setCreatedby(getCreatedBy());
                entity.setCreatedon(getCurrentTime());
                entity.setUserchange(getCreatedBy());
                entity.setTimestampchange(getCurrentTime());
                entity.setStatus(convertIntegerToBoolean(value.getStatus()));
                terminalSitingRepository.saveAndFlush(entity);
                log.info("Terminal siting : " + value.getId() + " processed");
            });
            persistValue.add("Count : " + String.valueOf(terminalSitingDto.size()));
            successData.append("Terminal siting :")
                    .append(persistValue)
                    .append(System.getProperty("line.separator"));
        } catch (Exception e) {
            log.error("Terminal siting not persist " + e);
            e.printStackTrace();
            failedData.append("Terminal siting :").append(e).append(System.getProperty("line.separator"));
        }
    }

    // -------------------------- TERMINAL TAG --------------------------

    private void saveTerminalTag(List<TerminalTagDto> terminalTagDto) {
        try {
            StringJoiner persistValue = new StringJoiner("[", ",", "]");

            terminalTagDto.forEach(value -> {
                TerminalTag entity = new TerminalTag();

                log.info("Terminal Tag : " + value.getId() + " is inprocess");

                entity.setTagValue(value.getTagValue());
                entity.setTagId(value.getTagId());
                entity.setTerminalId(value.getAtmTerminalId());
                entity.setId(convertIntToBigInt(value.getId()));
                entity.setCreatedby(getCreatedBy());
                entity.setCreatedon(getCurrentTime());
                entity.setUserchange(getCreatedBy());
                entity.setTimestampchange(getCurrentTime());
                entity.setDeleted(value.getDeleted());

                terminalTagRepository.saveAndFlush(entity);

                log.info("Terminal Tag : " + value.getId() + " processed");
            });

            persistValue.add("Count : " + terminalTagDto.size());
            successData.append("Terminal Tag : ").append(persistValue)
                    .append(System.getProperty("line.separator"));

        } catch (Exception e) {
            log.error("Terminal Tag not persist " + e);
            e.printStackTrace();
            failedData.append("Terminal Tag : ").append(e)
                    .append(System.getProperty("line.separator"));
        }
    }

    // -------------------------- TAG (GENERIC) --------------------------

    private void saveTag(List<TagDto> terminalSitingDto) {
        try {
            StringJoiner persistValue = new StringJoiner("[", ",", "]");
            terminalSitingDto.forEach(value -> {
                Tag entity = new Tag();
                log.info("Tag : " + value.getId() + " is inprocess");
                entity.setTagName(value.getTagName());
                entity.setId(convertIntToBigInt(value.getId()));
                entity.setCreatedby(getCreatedBy());
                entity.setCreatedon(getCurrentTime());
                entity.setUserchange(getCreatedBy());
                entity.setTimestampchange(getCurrentTime());
                entity.setDeleted(value.getDeleted());
                tagRepository.saveAndFlush(entity);
                log.info("Tag : " + value.getId() + " processed");
            });
            persistValue.add("Count : " + String.valueOf(terminalSitingDto.size()));
            successData.append("Tag :")
                    .append(persistValue)
                    .append(System.getProperty("line.separator"));
        } catch (Exception e) {
            log.error("Tag not persist " + e);
            e.printStackTrace();
            failedData.append("Tag :").append(e).append(System.getProperty("line.separator"));
        }
    }

    // -------------------------- DEVICE (TERMINAL) --------------------------

    private void saveDevice(List<DeviceSyncDto> deviceDtoList) {
        try {

            log.info("DeviceDTOList, {}",deviceDtoList);
            StringJoiner persistValue = new StringJoiner(",", "[", "]");

            deviceDtoList.forEach(value -> {
                boolean keyTableFlag = false;

                TerminalAtm entity = terminalRepository.findByTermid(value.getTerminal().getTerminalId());
                log.info("Terminal :" + value.getId() + " is in process");

                boolean flagTerminalPatch = false;
                TerminalPatch terminalPatch = null;

                if (entity == null) {
                    keyTableFlag = true;
                    entity = new TerminalAtm();

                    if (Boolean.TRUE.equals(value.getTerminal().getInheritAddress())) {
                        entity.setInheritaddressfromlocation(value.getTerminal().getInheritAddress());
                        entity.setAddress(null);
                    } else {
                        BigInteger addressId = maxId.add(BigInteger.ONE);
                        maxId = addressId;

                        saveAddressDetail(
                                value.getTerminal().getAddressDetail(),
                                addressId,
                                convertCharToBoolean(value.getDeleted())
                        );

                        entity.setAddress(addressId);
                        entity.setInheritaddressfromlocation(value.getTerminal().getInheritAddress());
                    }

                    BigInteger optionId1 = optionId.add(BigInteger.ONE);
                    optionId = optionId1;

                    saveOption(
                            value.getTerminal().getAtmOption(),
                            optionId1,
                            convertCharToBoolean(value.getDeleted())
                    );

                    entity.setOptions(optionId1);

                    terminalPatch = saveTerminalPatch(value);
                    flagTerminalPatch = true;

                    entity.setDisp1Id(setDisp1Id());
                    entity.setCashAcceptor1Id(setCashAcceptor1Id());
                    entity.setChequeDepository(setChequeDepository());
                    entity.setLastpolltime(null);

                } else {

                    if (isChanged(entity, value)) {
                        terminalPatch = saveTerminalPatch(value);
                        flagTerminalPatch = true;
                    }

                    BigInteger addressId = entity.getAddress();
                    if (addressId != null) {
                        saveAddressDetail(
                                value.getTerminal().getAddressDetail(),
                                addressId,
                                convertCharToBoolean(value.getDeleted())
                        );
                    }
                    entity.setAddress(addressId);

                    BigInteger optionId1 = entity.getOptions();
                    saveOption(
                            value.getTerminal().getAtmOption(),
                            optionId1,
                            convertCharToBoolean(value.getDeleted())
                    );
                    entity.setOptions(optionId1);
                }

                entity.setBranchSortCode(value.getTerminal().getBranchSortCode());
                entity.setCode(value.getTerminal().getTerminalId());
                entity.setAutodbpwd((short) 1);
                entity.setCashdevice2(null);
                entity.setClientversion("1");
                entity.setDeleted(convertCharToBoolean(value.getDeleted()));
                entity.setDescription(value.getTerminal().getDescription());
                entity.setEppserialnumber(value.getTerminal().getEppSerialNumber());
                entity.setInservice((short) 1);
                entity.setIpaddress(null);
                entity.setLocation(value.getLocationId());
                entity.setMacaddress(value.getTerminal().getMacAddress());
                entity.setOosreason(null);
                entity.setTerminalmodel(value.getTerminal().getTerminalModel().getId());
                entity.setPollintervalmissespermitted(3);
                entity.setPollintervalseconds(60);
                entity.setRklFlag(value.getTerminal().getRklFlag());
                entity.setTermcapabilities(null);
                entity.setUtcoffset(5);
                entity.setTermid(value.getTerminal().getTerminalId());
                entity.setCreatedBy(getCreatedBy());
                entity.setCreatedOn(getCurrentTime());
                entity.setUserChange(getCreatedBy());
                entity.setTimestampChange(getCurrentTime());

                TerminalAtm finalEntity = terminalRepository.saveAndFlush(entity);

                if (keyTableFlag) {
                    saveKeyTable(value.getTerminal().getTerminalId());
                }

                if (flagTerminalPatch) {
                    terminalPatch.setTerminalAtm(finalEntity.getTermid());
                    // Code commented as it is not present in BNT ATM SERVER
                    //terminalPatchRepository.saveAndFlush(terminalPatch);
                }

                log.info("Terminal:" + value.getId() + " processed");
            });

            persistValue.add("Count : " + deviceDtoList.size());

            successData.append("Terminal :")
                    .append(persistValue)
                    .append(System.lineSeparator());

        } catch (Exception e) {
            log.error("Terminal not persist", e);
            e.printStackTrace();

            failedData.append("Terminal :")
                    .append(e)
                    .append(System.lineSeparator());
        }
    }


    private boolean isChanged(TerminalAtm entity, DeviceSyncDto dto) {
        if (entity.getRklFlag() != dto.getTerminal().getRklFlag()) {
            return true;
        }

        if (entity.getLocation() != dto.getLocationId()) {
            return true;
        }

        TerminalAddressDetail terminalAddressDetailDto = dto.getTerminal().getAddressDetail();
        if (entity.getAddress() == null) {
            return false;
        }

        Address address = addressRepository.findById(entity.getAddress()).get();
        if (address == null) {
            return false;
        }

        if (terminalAddressDetailDto.getAddress1() != null) {
            if (!terminalAddressDetailDto.getAddress1().equals(address.getAddress1())) {
                return true;
            }
        }

        if (terminalAddressDetailDto.getAddress2() != null) {
            if (!terminalAddressDetailDto.getAddress2().equals(address.getAddress2())) {
                return true;
            }
        }

        if (terminalAddressDetailDto.getCity() != null) {
            if (!terminalAddressDetailDto.getCity().equals(address.getCity())) {
                return true;
            }
        }

        if (terminalAddressDetailDto.getCountry() != null) {
            if (!terminalAddressDetailDto.getCountry().equals(address.getCountryid().intValue())) {
                return true;
            }
        }

        if (terminalAddressDetailDto.getEmail() != null) {
            if (!terminalAddressDetailDto.getEmail().equals(address.getEmail())) {
                return true;
            }
        }

        if (terminalAddressDetailDto.getPhone() != null) {
            if (!terminalAddressDetailDto.getPhone().equals(address.getPhone())) {
                return true;
            }
        }

        if (terminalAddressDetailDto.getPostalCode() != null) {
            if (!terminalAddressDetailDto.getPostalCode().equals(address.getPostcode())) {
                return true;
            }
        }

        return false;
    }

    // -------------------------- KEY TABLE & PATCH --------------------------

    private String generateTerminalDbPassword() {
        StringBuilder dbPassword = new StringBuilder();
        SecureRandom random = new SecureRandom();
        char[] possible = "ABCDEFGHJKLMNPRSTUVWXYZabcdefghijklmnpqrstuvwxy0123456789".toCharArray();
        for (int i = 0; i < 16; i++) {
            dbPassword.append(possible[(int) (random.nextDouble() * possible.length)]);
        }
        return dbPassword.toString();
    }

    private void saveKeyTable(String terminalId) {
        KeyTable keytable = new KeyTable();

        keytable.setId(getMaxKeyTable());
        keytable.setAtmkcv(null);
        keytable.setKeycheckvalue("");
        keytable.setKeyCode("TERMINALDBPASSWORD");
        keytable.setKeyexpiry(plusYearsTimeStamp(1));
        keytable.setKeyname("Terminal Database Password");
        keytable.setKeyvalidfrom(currentdate);
        keytable.setKeyvalue(generateTerminalDbPassword());
        keytable.setOldkeycheckvalue(null);
        keytable.setOldkeyvalue(null);
        keytable.setTerminalAtm(terminalId);
        keytable.setDeleted(false);
        keytable.setCreatedby(getCreatedBy());
        keytable.setCreatedon(getCurrentTime());
        keytable.setUserchange(getCreatedBy());
        keytable.setTimestampchange(getCurrentTime());

        keyTableRepository.save(keytable);
    }


    private TerminalPatch saveTerminalPatch(DeviceSyncDto dto) {
        TerminalPatch terminalPatch = new TerminalPatch();
        terminalPatch.setId(getMaxKeyTable());
        terminalPatch.setPatchStatus(true);
        terminalPatch.setRetry(true);
        terminalPatch.setCreatedby(getCreatedBy());
        terminalPatch.setCreatedon(getCurrentTime());
        terminalPatch.setUserchange(getCreatedBy());
        terminalPatch.setTimestampchange(getCurrentTime());
        terminalPatch.setEmail(dto.getUserEmail());
        return terminalPatch;
    }

    // -------------------------- CASH / CHEQUE / OPTIONS --------------------------

    private ChequeDepository setChequeDepository() {
        ChequeDepository chequeDepository = new ChequeDepository();
        chequeDepository.setBinCount(0);
        chequeDepository.setRetainBinCount(0);
        chequeDepository.setDeleted(false);
        chequeDepository.setCreatedBy(getCreatedBy());
        chequeDepository.setCreatedOn(getCurrentTime());
        chequeDepository.setUserChange(getCreatedBy());
        chequeDepository.setTimestampchange(getCurrentTime());
        chequeDepository.setId(getMaxChequeDepoId());
        return chequeDepository;
    }

    private CashDevice setDisp1Id() {
        CashDevice cashDevice = new CashDevice();
        cashDevice.setDispId("CashDispenser1");
        cashDevice.setReject(0);
        cashDevice.setRetract(0);
        cashDevice.setDeleted(false);
        cashDevice.setCreatedby(getCreatedBy());
        cashDevice.setCreatedon(getCurrentTime());
        cashDevice.setUserchange(getCreatedBy());
        cashDevice.setTimestampchange(getCurrentTime());
        cashDevice.setId(getMaxCashDeviceId());
        return cashDevice;
    }

    private CashDevice setCashAcceptor1Id() {
        CashDevice cashDevice = new CashDevice();
        cashDevice.setDispId("CashAcceptor1");
        cashDevice.setReject(0);
        cashDevice.setRetract(0);
        cashDevice.setDeleted(false);
        cashDevice.setCreatedby(getCreatedBy());
        cashDevice.setCreatedon(getCurrentTime());
        cashDevice.setUserchange(getCreatedBy());
        cashDevice.setTimestampchange(getCurrentTime());
        cashDevice.setId(getMaxCashDeviceId().add(BigInteger.ONE));
        return cashDevice;
    }

    private void saveOption(TerminalOption value, BigInteger id, Boolean deleted) {
        Options option = new Options();
        option.setCurrency(convertIntToBigInt(value.getCurrency()));
        option.setDccflag(value.getDccflag());
        option.setInheritCurrencyid(null);
        option.setInheritDccflag(null);
        option.setId(id);
        option.setCreatedby(getCreatedBy());
        option.setCreatedon(getCurrentTime());
        option.setUserchange(getCreatedBy());
        option.setTimestampchange(getCurrentTime());
        option.setDeleted(deleted);
        optionsRepository.saveAndFlush(option);
    }

    private void saveOption(AtmMerchantOptionDto value, BigInteger id, Boolean deleted) {
        Options option = new Options();
        option.setCurrency(value.getCurrency() == null ? null : convertIntToBigInt(value.getCurrency()));
        option.setDccflag(value.getDccFlag() == null ? null : convertBooleanToInteger(value.getDccFlag()));
        option.setInheritCurrencyid(null);
        option.setInheritDccflag(null);
        option.setId(id);
        option.setCreatedby(getCreatedBy());
        option.setCreatedon(getCurrentTime());
        option.setUserchange(getCreatedBy());
        option.setTimestampchange(getCurrentTime());
        option.setDeleted(deleted);
        optionsRepository.saveAndFlush(option);
    }

    // -------------------------- ADDRESS UTIL --------------------------

    private Integer convertBooleanToInteger(Boolean value) {
        return value.equals(true) ? 1 : 0;
    }

    private void saveAddressDetail(DetailSyncDto detailDto, BigInteger id, Boolean deleted) {
        Address address = new Address();
        address.setId(id);
        address.setAddress1(detailDto.getAddress1());
        address.setAddress2(detailDto.getAddress2());
        address.setCity(detailDto.getCity());
        address.setCountryid(convertIntToBigInt(detailDto.getCountryId()));
        address.setEmail(detailDto.getEmail());
        address.setPhone(detailDto.getPhone());
        address.setPostcode(detailDto.getZip());
        address.setCreatedby(getCreatedBy());
        address.setCreatedon(getCurrentTime());
        address.setUserchange(getCreatedBy());
        address.setTimestampchange(getCurrentTime());
        address.setDeleted(deleted);
        if (detailDto.getLatitude() != null) {
            address.setGeolat(Float.parseFloat(detailDto.getLatitude()));
        }
        if (detailDto.getLongitude() != null) {
            address.setGeolong(Float.parseFloat(detailDto.getLongitude()));
        }
        addressRepository.saveAndFlush(address);
    }

    private void saveAddressDetail(TerminalAddressDetail dto, BigInteger id, Boolean deleted) {
        Address address = new Address();
        address.setId(id);
        address.setAddress1(dto.getAddress1());
        address.setAddress2(dto.getAddress2());
        address.setCity(dto.getCity());
        address.setCountryid(convertIntToBigInt(dto.getCountry()));
        address.setEmail(dto.getEmail());
        address.setPhone(dto.getPhone());
        address.setPostcode(dto.getPostalCode());
        address.setCreatedby(getCreatedBy());
        address.setCreatedon(getCurrentTime());
        address.setUserchange(getCreatedBy());
        address.setTimestampchange(getCurrentTime());
        address.setDeleted(deleted);
        if (dto.getLatitude() != null) {
            address.setGeolat(Float.parseFloat(String.valueOf(dto.getLatitude())));
        }
        if (dto.getLongitude() != null) {
            address.setGeolong(Float.parseFloat(String.valueOf(dto.getLongitude())));
        }
        addressRepository.saveAndFlush(address);
    }

    private BigInteger getMaxAddressId() {
        BigInteger max = addressRepository.max();
        return max == null ? convertIntToBigInt(0) : max.add(BigInteger.ONE);
    }

    private BigInteger getMaxKeyTable() {
        BigInteger max = keyTableRepository.max();
        return max == null ? convertIntToBigInt(1) : max.add(BigInteger.ONE);
    }

    private BigInteger getMaxCashDeviceId() {
        BigInteger max = cashDeviceRepository.max();
        return max == null ? convertIntToBigInt(1) : max.add(BigInteger.ONE);
    }

    private BigInteger getMaxChequeDepoId() {
        BigInteger max = chequeDepositoryRepository.max();
        return max == null ? convertIntToBigInt(1) : max.add(BigInteger.ONE);
    }

    // -------------------------- TIME & MISC UTILS --------------------------

    public Timestamp getSystemCurrentTime() {
        return new Timestamp(new Date().getTime());
    }

    public Timestamp getCurrentTime() {
        return currentdate;
    }

    public Timestamp getCurrentTime1() {
        return addTimeBySeconds(getSystemCurrentTime(), 10);
    }

    public Timestamp plusYearsTimeStamp(int years) {
        Timestamp date = getSystemCurrentTime();
        Calendar calender = Calendar.getInstance();
        calender.setTimeInMillis(date.getTime());
        calender.add(Calendar.YEAR, years);
        Date changeDate = calender.getTime();
        return new Timestamp(calender.getTime().getTime());
    }

    public Timestamp addTimeBySeconds(Timestamp date, int sec) {
        log.info("before update :" + date);
        Calendar calender = Calendar.getInstance();
        calender.setTimeInMillis(date.getTime());
        calender.add(Calendar.SECOND, sec);
        Date changeDate = calender.getTime();
        log.info("after update +" + sec + " second ..." + changeDate);
        return new Timestamp(calender.getTime().getTime());
    }

    public int compare(long db, long sys) {
        return Long.compare(db, sys);
    }

    private BigInteger getCreatedBy() {
        return convertIntToBigInt(1);
    }

    private BigInteger convertIntToBigInt(Integer value) {
        return BigInteger.valueOf(value);
    }

    private Boolean convertCharToBoolean(Character value) {
        return !value.equals('0');
    }

    private Boolean convertIntegerToBoolean(Integer value) {
        return value != 0;
    }

}
