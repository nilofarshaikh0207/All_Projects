package com.bnt.dataclient.service;

import java.sql.Timestamp;
import java.util.Calendar;
import java.util.Date;
import java.util.List;
import java.util.StringJoiner;

import com.bnt.dataclient.atm.dto.TerminalModelAtmDto;
import com.bnt.dataclient.mapper.*;
import jakarta.transaction.Transactional;
import lombok.Getter;
import lombok.Setter;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.bnt.dataclient.dto.*;
import com.bnt.dataclient.entity.*;
import com.bnt.dataclient.repository.*;

import lombok.extern.slf4j.Slf4j;

@Getter
@Setter
@Slf4j
@Service
@Transactional
public class SwitchServiceImpl {

    private static final String DEVICE_MODEL = "Device Model :";
    private static final String BIN_ACCOUNT_TYPE = "BinAccountType :";
    private static final String BIN_ACCOUNT_TYPE_MASTER = "BinAccountTypeMaster :";
    private static final String BIN_ACCOUNT_TRANSACTION_TYPE = "BinAccountTransactionType :";
    private static final String BIN_TABLE = "BinTable :";
    private static final String BIN_MASTER = "BinMaster :";
    private static final String COUNTRY = "Country :";
    private static final String ACQUIRER_MAPPING = "AcquirerMapping :";
    private static final String STATE = "State :";
    private static final String CURRENCY = "Currency :";
    private static final String LOCATION = "Location :";
    private static final String MERCHANT = "Merchant :";
    private static final String ACQUIRER_ID_CONFIG = "AcquirerIdConfig :";
    private static final String MERCHANT_GROUP = "MerchantGroup :";
    private static final String DEVICE = "Device :";
    private static final String DEVICE_TYPE = "DeviceType :";
    private static final String INSTITUTION_DETAIL = "InstitutionDetail :";
    private static final String LINE_SEPARATOR = "line.separator";
    private static final String COUNT = "Count : ";
    private static final String PROCESSED = " processed";
    private static final String IS_INPROCESS = " is inprocess";
    private static final String INSTITUTION2 = "Institution :";
    private static final String HOLIDAY_CALENDER = "Holiday Calender :";

    @Autowired private InstitutionRepository institutionRepository;

    @Autowired private InstitutionDetailRepository institutionDetailRepository;

    @Autowired private DeviceTypeRepository deviceTypeRepository;

    @Autowired private DeviceRepository deviceRepository;

    @Autowired private TerminalDataRepository terminalDataRepository;

    @Autowired private MerchantInstitutionRepository merchantInsRepository;

    @Autowired private MerchantInstitutionDetailRepository merchantInstitutionDetailRepository;

    @Autowired private AcquirerIdConfigRepository acquirerIdConfigRepository;

    @Autowired private MerchantRepository merchantRepository;

    @Autowired private MerchantDetailRepository merchantDetailRepository;

    @Autowired private MerchantProfileRepository merchantProfileRepository;

    @Autowired private LocationRepository locationRepository;

    @Autowired private LocationDetailRepository locationDetailRepository;

    @Autowired private CurrencyRepository currencyRepository;

    @Autowired private CountryRepository countryRepository;

    @Autowired private CountryStateRepository stateRepository;

    @Autowired private AcquirerMappingRepository acqRepository;

    @Autowired private DeviceModelRepository deviceModelRepository;

    @Autowired private DeviceModelConfigurationRepository deviceModelConfiguratonRepository;

    @Autowired private TerminalModelRepository terminalModelRepository;

    @Autowired private TerminalVendorRepository terminalVendorRepository;

    @Autowired private TerminalSitingRepository terminalSitingRepository;

    @Autowired private TerminalTypeRepository terminalTypeRepository;

    @Autowired private LookupValueRepository lookupValueRepository;

    @Autowired private LookupTypeRepository lookupTypeRepository;

//    @Autowired private BinAccountTransactionTypeRepository txnTypeRepository;
//    @Autowired private BinAccountTypeMasterRepository typeMasterRepository;
//    @Autowired private BinAccountTypeRepository typeRepository;
//    @Autowired private BinMasterRepository binMasterRepository;
//    @Autowired private BinTableRepository binTableRepository;
//    @Autowired private HolidayRepository holidayRepository;


    @Autowired private InstitutionMapper institutionMapper;
    @Autowired private InstitutionDetailMapper institutionDetailMapper;
    @Autowired private DeviceTypeMapper deviceTypeMapper;
    @Autowired private DeviceMapper deviceMapper;
    @Autowired private TerminalDataMapper terminalDataMapper;
    @Autowired private MerchantInstitutionMapper merchantInstitutionMapper;
    @Autowired private MerchantInstitutionDetailMapper merchantInstitutionDetailMapper;
    @Autowired private AcquirerIdConfigMapper acquirerIdConfigMapper;
    @Autowired private MerchantMapper merchantMapper;
    @Autowired private MerchantDetailMapper merchantDetailMapper;
    @Autowired private MerchantProfileMapper merchantProfileMapper;
    @Autowired private LocationMapper locationMapper;
    @Autowired private LocationDetailMapper locationDetailMapper;
    @Autowired private CurrencyMapper currencyMapper;
    @Autowired private CountryStateMapper countryStateMapper;
    @Autowired private CountryMapper countryMapper;
    @Autowired private AcquirerMappingMapper acquirerMappingMapper;
    @Autowired private DeviceModelMapper deviceModelMapper;
    @Autowired private DeviceModelConfigurationMapper deviceModelConfigurationMapper;
    @Autowired private TerminalModelMapper terminalModelMapper;
    @Autowired private TerminalVendorMapper terminalVendorMapper;
    @Autowired private TerminalSitingMapper terminalSitingMapper;
    @Autowired private TerminalTypeMapper terminalTypeMapper;
    @Autowired private LookupValueMapper lookupValueMapper;
    @Autowired private LookupTypeMapper lookupTypeMapper;


    private StringBuilder successData;
    private StringBuilder failedData;

    public Timestamp currentdate = null;

    @Transactional
    public void executeSwitch(DatabaseSyncUpDto databaseSyncUpDto) {
        currentdate = getCurrentTime1();
        successData = new StringBuilder();
        failedData = new StringBuilder();

        extracted1(databaseSyncUpDto);
        extracted2(databaseSyncUpDto);
        extracted3(databaseSyncUpDto);

        switchDevice(databaseSyncUpDto);

        extracted4(databaseSyncUpDto);
        //binData(databaseSyncUpDto);

//        if (databaseSyncUpDto.getHolidayCalendar() != null)
//            saveHolidayCalendar(databaseSyncUpDto.getHolidayCalendar());

        if (databaseSyncUpDto.getTerminalTypeDto() != null)
            saveTerminalTypConfiguration(databaseSyncUpDto.getTerminalTypeDto());

        if (databaseSyncUpDto.getTerminalSitingDto() != null)
            saveTerminalSitingConfiguration(databaseSyncUpDto.getTerminalSitingDto());

        if (databaseSyncUpDto.getTerminalVendorDto() != null)
            saveTerminalVendorConfiguration(databaseSyncUpDto.getTerminalVendorDto());

        if (databaseSyncUpDto.getTerminalModelDto() != null)
            saveTerminalModelConfiguration(databaseSyncUpDto.getTerminalModelDto());
    }

    @Transactional
    public void executeRecon(DatabaseSyncUpDto databaseSyncUpDto) {
        currentdate = getCurrentTime1();
        successData = new StringBuilder();
        failedData = new StringBuilder();

        extracted1(databaseSyncUpDto);
        extracted2(databaseSyncUpDto);
        extracted3(databaseSyncUpDto);

        reconDevice(databaseSyncUpDto);

        extracted4(databaseSyncUpDto);
        //binData(databaseSyncUpDto);

        if (databaseSyncUpDto.getTerminalTypeDto() != null)
            saveTerminalTypConfiguration(databaseSyncUpDto.getTerminalTypeDto());

        if (databaseSyncUpDto.getTerminalSitingDto() != null)
            saveTerminalSitingConfiguration(databaseSyncUpDto.getTerminalSitingDto());

        if (databaseSyncUpDto.getTerminalVendorDto() != null)
            saveTerminalVendorConfiguration(databaseSyncUpDto.getTerminalVendorDto());

        if (databaseSyncUpDto.getTerminalModelDto() != null)
            saveTerminalModelConfiguration(databaseSyncUpDto.getTerminalModelDto());
    }

    private void extracted1(DatabaseSyncUpDto dto) {
        if (dto.getCurrency() != null) saveCurrency(dto.getCurrency());
        if (dto.getCountry() != null) saveCountry(dto.getCountry());
        if (dto.getState() != null) saveState(dto.getState());
        if (dto.getLookupTypeDto() != null) saveLookupType(dto.getLookupTypeDto());
        if (dto.getLookupValueDto() != null) saveLookupValue(dto.getLookupValueDto());
    }

    private void extracted2(DatabaseSyncUpDto dto) {
        if (dto.getInstitution() != null) saveInstitution(dto.getInstitution());
        if (dto.getInstitutionDetail() != null) saveInstitutionDetail(dto.getInstitutionDetail());
        if (dto.getAcquirerIdConfig() != null) saveAcquirerIdConfig(dto.getAcquirerIdConfig());
        if (dto.getMerchantins() != null) saveMerchantGroup(dto.getMerchantins());
    }

    private void extracted3(DatabaseSyncUpDto dto) {
        if (dto.getMerchant() != null) saveMerchant(dto.getMerchant());
        if (dto.getLocation() != null) saveLocation(dto.getLocation());
        if (dto.getDevicetype() != null) saveDeviceType(dto.getDevicetype());
    }

    private void extracted4(DatabaseSyncUpDto dto) {
        if (dto.getAcquirerMapping() != null) saveAcquirerMapping(dto.getAcquirerMapping());
        if (dto.getDeviceModelDto() != null) saveDeviceModel(dto.getDeviceModelDto());
        if (dto.getDeviceModelConfigurationDto() != null)
            saveDeviceModelConfiguration(dto.getDeviceModelConfigurationDto());
    }

    private void switchDevice(DatabaseSyncUpDto dto) {
        if (dto.getDevice() != null) saveDevice(dto.getDevice());
    }

    private void reconDevice(DatabaseSyncUpDto dto) {
        if (dto.getDevice() != null) saveDeviceRecon(dto.getDevice());
    }

//    private void binData(DatabaseSyncUpDto dto) {
//        if (dto.getBinData() == null) return;
//
//        if (dto.getBinData().getBinMasterList() != null)
//            saveBinMaster(dto.getBinData().getBinMasterList());
//
//        if (dto.getBinData().getBinTableList() != null)
//            saveBinTable(dto.getBinData().getBinTableList());
//
//        if (dto.getBinData().getBinAccountTypeMasterList() != null)
//            saveTypeMaster(dto.getBinData().getBinAccountTypeMasterList());
//
//        if (dto.getBinData().getBinAccountTypeList() != null)
//            saveType(dto.getBinData().getBinAccountTypeList());
//
//        if (dto.getBinData().getBinAccountTransactionTypeList() != null)
//            saveTxnType(dto.getBinData().getBinAccountTransactionTypeList());
//    }


    private void saveInstitution(List<InstitutionDto> institution) {
        try {
            StringJoiner persistValue = new StringJoiner(",", "[", "]");

            institution.forEach(value -> {
                log.info(INSTITUTION2 + value.getId() + IS_INPROCESS);

                Institution entity = new Institution();
                entity.setCode(value.getCode());
                entity.setName(value.getName());
                entity.setDescription(value.getDescription());
                entity.setActivateOn(value.getActivateOn());
                entity.setExpiryOn(value.getExpiryOn());
                entity.setDeleted(value.getDeleted());
                entity.setStatus(value.getStatus());
                entity.setLocked(value.getLocked());
                entity.setCreatedBy(getCreatedBy());
                entity.setCreatedOn(getCurrentTime());
                entity.setUpdatedBy(getCreatedBy());
                entity.setUpdatedOn(getCurrentTime());

                institutionRepository.saveAndFlush(entity);
                log.info(INSTITUTION2 + value.getId() + PROCESSED);
            });

            persistValue.add(COUNT + institution.size());
            successData.append(INSTITUTION2).append(persistValue).append(System.getProperty(LINE_SEPARATOR));

        } catch (Exception e) {
            log.error("institution not persist" + e);
            failedData.append(INSTITUTION2).append(e).append(System.getProperty(LINE_SEPARATOR));
        }
    }


    private void saveInstitutionDetail(List<InstitutionDetailDto> institutionDetail) {
        try {
            StringJoiner persistValue = new StringJoiner(",", "[", "]");

            institutionDetail.forEach(value -> {
                log.info(INSTITUTION_DETAIL + value.getId() + IS_INPROCESS);

                InstitutionDetail entity = new InstitutionDetail();

                entity.setAddress1(value.getAddress1());
                entity.setAddress2(value.getAddress2());
                entity.setState(value.getState());
                entity.setCity(value.getCity());
                entity.setPostalCode(value.getPostalCode());
                entity.setCountry(getCountry(value.getCountryId()));
                entity.setPhone(value.getPhone());
                entity.setFax(value.getFax());
                entity.setWebSite(value.getWebSite());
                entity.setOfficialEmail(value.getOfficialEmail());
                entity.setInstitution(getInstitution(value.getInstitutionId()));
                entity.setCreatedBy(getCreatedBy());
                entity.setCreatedOn(getCurrentTime());
                entity.setUpdatedBy(getCreatedBy());
                entity.setUpdatedOn(getCurrentTime());

                institutionDetailRepository.saveAndFlush(entity);

                log.info(INSTITUTION_DETAIL + value.getId() + PROCESSED);
            });

            persistValue.add(COUNT + institutionDetail.size());
            successData.append(INSTITUTION_DETAIL).append(persistValue).append(System.getProperty(LINE_SEPARATOR));

        } catch (Exception e) {
            log.error("institutionDetail not persist" + e);
            failedData.append(INSTITUTION_DETAIL).append(e).append(System.getProperty(LINE_SEPARATOR));
        }
    }


    private void saveDeviceType(List<DeviceTypeSyncDto> list) {
        try {
            StringJoiner persistValue = new StringJoiner(",", "[", "]");

            list.forEach(value -> {
                log.info(DEVICE_TYPE + value.getId() + IS_INPROCESS);

                DeviceType entity = new DeviceType();

                entity.setCode(value.getCode());
                entity.setLocked(value.getLocked());
                entity.setDeleted(value.getDeleted());
                entity.setCreatedBy(getCreatedBy());
                entity.setCreatedOn(getCurrentTime());
                entity.setUpdatedBy(getCreatedBy());
                entity.setUpdatedOn(getCurrentTime());

                deviceTypeRepository.saveAndFlush(entity);

                log.info(DEVICE_TYPE + value.getId() + PROCESSED);
            });

            persistValue.add(COUNT + list.size());
            successData.append(DEVICE_TYPE).append(persistValue).append(System.getProperty(LINE_SEPARATOR));

        } catch (Exception e) {
            log.error("DeviceType not persist" + e);
            failedData.append(DEVICE_TYPE).append(e).append(System.getProperty(LINE_SEPARATOR));
        }
    }


    private void saveDevice(List<DeviceSyncDto> deviceDtoList) {
        try {
            StringJoiner persistValue = new StringJoiner(",", "[", "]");

            deviceDtoList.forEach(dto -> {
                log.info(DEVICE + dto.getId() + IS_INPROCESS);

                Device entity = new Device();

                entity.setMerchant(getMerchant(dto.getMerchantId()));
                entity.setLocation(getLocation(dto.getLocationId()));
                entity.setType(getDeviceType(dto.getDeviceType()));
                entity.setCode(dto.getCode());
                entity.setActivateOn(dto.getActivateOn());
                entity.setLocked(dto.getLocked());
                entity.setDeleted(dto.getDeleted());
                entity.setPosSafetyFlag(dto.getPosSafetyFlag());
                entity.setReversalTimeout(dto.getReversalTimeout());
                entity.setAdditionalAttribute(dto.getAdditionalAttribute());
                entity.setPedId(dto.getPedId());
                entity.setDeviceModelId(dto.getDeviceModelId());
                entity.setPedSerialNo(dto.getPedSerialNo());
                entity.setName(dto.getName());
                entity.setCreatedBy(getCreatedBy());
                if (entity.getCreatedOn() == null) {
                    entity.setCreatedOn(getCurrentTime());
                }
                entity.setUpdatedBy(getCreatedBy());
                entity.setUpdatedOn(getCurrentTime());

                deviceRepository.saveAndFlush(entity);

                log.info(DEVICE + dto.getId() + PROCESSED);
            });

            persistValue.add(COUNT + deviceDtoList.size());
            successData.append(DEVICE).append(persistValue).append(System.getProperty(LINE_SEPARATOR));

        } catch (Exception e) {
            log.error("Device not persist" + e);
            failedData.append(DEVICE).append(e).append(System.getProperty(LINE_SEPARATOR));
        }
    }


    private void saveDeviceRecon(List<DeviceSyncDto> deviceDtoList) {
        try {
            StringJoiner persistValue = new StringJoiner(",", "[", "]");

            deviceDtoList.forEach(dto -> {
                log.info(DEVICE + dto.getId() + IS_INPROCESS);

                TerminalData entity = new TerminalData();

                entity.setMerchant(getMerchant(dto.getMerchantId()));
                entity.setLocation(getLocation(dto.getLocationId()));
                entity.setType(getDeviceType(dto.getDeviceType()));
                entity.setBranchSortCode(dto.getBranchSortCode());
                entity.setTerminalType(dto.getTerminalType());
                entity.setCode(dto.getCode());
                entity.setActivateOn(dto.getActivateOn());
                entity.setLocked(dto.getLocked());
                entity.setDeleted(dto.getDeleted());
                entity.setPosSafetyFlag(dto.getPosSafetyFlag());
                entity.setReversalTimeout(dto.getReversalTimeout());
                entity.setAdditionalAttribute(dto.getAdditionalAttribute());
                entity.setPedId(dto.getPedId());
                entity.setDeviceModelId(dto.getDeviceModelId());
                entity.setPedSerialNo(dto.getPedSerialNo());
                entity.setName(dto.getName());
                entity.setCreatedBy(getCreatedBy());
                entity.setCreatedOn(getCurrentTime());
                entity.setUpdatedBy(getCreatedBy());
                entity.setUpdatedOn(getCurrentTime());

                terminalDataRepository.saveAndFlush(entity);

                log.info(DEVICE + dto.getId() + PROCESSED);
            });

            persistValue.add(COUNT + deviceDtoList.size());
            successData.append(DEVICE).append(persistValue).append(System.getProperty(LINE_SEPARATOR));

        } catch (Exception e) {
            log.error("Device not persist" + e);
            failedData.append(DEVICE).append(e).append(System.getProperty(LINE_SEPARATOR));
        }
    }


    private void saveMerchantGroup(List<MerchantGroupSyncDto> list) {
        try {
            StringJoiner persistValue = new StringJoiner(",", "[", "]");

            list.forEach(value -> {
                log.info(MERCHANT_GROUP + value.getId() + IS_INPROCESS);

                MerchantInstitution mi = merchantInsRepository.findById(value.getId())
                        .orElseGet(() -> merchantInstitutionMapper.toEntity(value));

                mi.setInstitution(getInstitution(value.getInstitutionId()));
                mi.setAcquirer(value.getAcquirerId());
                mi.setActivateOn(value.getActivateOn());
                mi.setCreatedBy(getCreatedBy());
                mi.setCreatedOn(getCurrentTime());
                mi.setUpdatedBy(getCreatedBy());
                mi.setUpdatedOn(getCurrentTime());

                MerchantInstitutionDetail detail = merchantInstitutionDetailRepository.findById(value.getId())
                                .orElseGet(() -> merchantInstitutionDetailMapper.toEntity(value.getMerchantInstitutionDetail()));

                detail.setMerchantInstitution(mi);
                detail.setCountry(getCountry(value.getMerchantInstitutionDetail().getCountryId()));
                detail.setCountryState(getCountryState(value.getMerchantInstitutionDetail().getState()));
                detail.setCreatedBy(getCreatedBy());
                detail.setCreatedOn(getCurrentTime());
                detail.setUpdatedBy(getCreatedBy());
                detail.setUpdatedOn(getCurrentTime());

                mi.setMerchantInstitutionDetail(detail);

                merchantInsRepository.saveAndFlush(mi);

                log.info(MERCHANT_GROUP + value.getId() + PROCESSED);
            });

            persistValue.add(COUNT + list.size());
            successData.append(MERCHANT_GROUP).append(persistValue).append(System.getProperty(LINE_SEPARATOR));

        } catch (Exception e) {
            log.error("MerchantGroup not persist" + e);
            failedData.append(MERCHANT_GROUP).append(e).append(System.getProperty(LINE_SEPARATOR));
        }
    }


    private void saveAcquirerIdConfig(List<AcquirerIdConfigSyncDto> list) {
        try {
            StringJoiner persistValue = new StringJoiner(",", "[", "]");

            list.forEach(value -> {
                log.info(ACQUIRER_ID_CONFIG + value.getId() + IS_INPROCESS);

                AcquirerIdConfig acquirerIdConfig = new AcquirerIdConfig();
                acquirerIdConfig.setCountry(getCountry(value.getCountryId()));
                acquirerIdConfig.setName(value.getName());
                acquirerIdConfig.setCode(value.getCode());
                acquirerIdConfig.setDescription(value.getDescription());
                acquirerIdConfig.setOnusValidate(value.getOnusValidate().charAt(0));
                acquirerIdConfig.setRefundOffline(value.getRefundOffline());
                acquirerIdConfig.setAdviceMatch(value.isAdviceMatch());
                acquirerIdConfig.setPosSms(value.getPosSms());
                acquirerIdConfig.setPosDms(value.getPosDms());
                acquirerIdConfig.setTxtnypeSms(value.getTxntypeSms());
                acquirerIdConfig.setTxtnypeDms(value.getTxntypeDms());
                acquirerIdConfig.setAccounttypeSms(value.getAccounttypeSms());
                //acquirerIdConfig.setAccounttypeDms();
                acquirerIdConfig.setDeleted(value.getDeleted());
                acquirerIdConfig.setActive(value.isActive());
                acquirerIdConfig.setCreatedBy(getCreatedBy());
                acquirerIdConfig.setCreatedOn(getCurrentTime());
                acquirerIdConfig.setUpdatedBy(getCreatedBy());
                acquirerIdConfig.setUpdatedOn(getCurrentTime());

                acquirerIdConfigRepository.saveAndFlush(acquirerIdConfig);

                log.info(ACQUIRER_ID_CONFIG + value.getId() + PROCESSED);
            });

            persistValue.add(COUNT + list.size());
            successData.append(ACQUIRER_ID_CONFIG).append(persistValue).append(System.getProperty(LINE_SEPARATOR));

        } catch (Exception e) {
            log.error("AcquirerIdConfig not persist" + e);
            failedData.append(ACQUIRER_ID_CONFIG).append(e).append(System.getProperty(LINE_SEPARATOR));
        }
    }


    private void saveMerchant(List<MerchantSyncDto> list) {
        try {
            StringJoiner persistValue = new StringJoiner(",", "[", "]");

            list.forEach(value -> {
                log.info(MERCHANT + value.getId() + IS_INPROCESS);

                Merchant entity = merchantRepository.findById(value.getId())
                        .orElseGet(() -> merchantMapper.toEntity(value));

                entity.setMerchantInstitution(getMerchantInstitution(value.getMerchantGroup()));

                MerchantDetail detail = merchantDetailRepository.findById(value.getId())
                                .orElseGet(() -> merchantDetailMapper.toEntity(value.getMerchantDetail()));

                detail.setCountry(getCountry(value.getMerchantDetail().getCountryId()));
                detail.setCountryState(getCountryState(value.getMerchantDetail().getState()));
                detail.setCreatedBy(getCreatedBy());
                detail.setCreatedOn(getCurrentTime());
                detail.setUpdatedBy(getCreatedBy());
                detail.setUpdatedOn(getCurrentTime());
                detail.setMerchant(entity);

                MerchantProfile profile = merchantProfileRepository.findById(value.getId())
                                .orElseGet(() -> merchantProfileMapper.toEntity(value.getMerchantProfile()));

                profile.setMerchant(entity);
                profile.setCreatedBy(getCreatedBy());
                profile.setCreatedOn(getCurrentTime());
                profile.setUpdatedBy(getCreatedBy());
                profile.setUpdatedOn(getCurrentTime());

                entity.setMerchantDetail(detail);
                entity.setMerchantProfile(profile);
                entity.setActivateOn(value.getActivateOn());
                entity.setCreatedBy(getCreatedBy());
                entity.setCreatedOn(getCurrentTime());
                entity.setUpdatedBy(getCreatedBy());
                entity.setUpdatedOn(getCurrentTime());

                merchantRepository.saveAndFlush(entity);

                log.info(MERCHANT + value.getId() + PROCESSED);
            });

            persistValue.add(COUNT + list.size());
            successData.append(MERCHANT).append(persistValue).append(System.getProperty(LINE_SEPARATOR));

        } catch (Exception e) {
            log.error("Merchant not persist" + e);
            failedData.append(MERCHANT).append(e).append(System.getProperty(LINE_SEPARATOR));
        }
    }


    private void saveLocation(List<LocationSyncDto> list) {
        try {
            StringJoiner persistValue = new StringJoiner(",", "[", "]");

            list.forEach(value -> {
                log.info(LOCATION + value.getId() + IS_INPROCESS);

                Location entity = locationRepository.findById(value.getId())
                        .orElseGet(() -> locationMapper.toEntity(value));
                entity.setMerchant(getMerchant(value.getMerchantId()));

                LocationDetail detail = locationDetailRepository.findById(value.getId())
                        .orElseGet(() -> locationDetailMapper.toEntity(value.getLocationDetail()));

                detail.setLocation(entity);
                detail.setCountry(getCountry(value.getLocationDetail().getCountryId()));
                detail.setCountryState(getCountryState(value.getLocationDetail().getState()));
                detail.setCreatedBy(getCreatedBy());
                detail.setCreatedOn(getCurrentTime());
                detail.setUpdatedBy(getCreatedBy());
                detail.setUpdatedOn(getCurrentTime());

                entity.setActivatedOn(value.getActivateOn());
                entity.setLocationDetail(detail);
                entity.setCreatedBy(getCreatedBy());
                entity.setCreatedOn(getCurrentTime());
                entity.setUpdatedBy(getCreatedBy());
                entity.setUpdatedOn(getCurrentTime());

                locationRepository.saveAndFlush(entity);

                log.info(LOCATION + value.getId() + PROCESSED);
            });

            persistValue.add(COUNT + list.size());
            successData.append(LOCATION).append(persistValue).append(System.getProperty(LINE_SEPARATOR));

        } catch (Exception e) {
            log.error("Location not persist" + e);
            failedData.append(LOCATION).append(e).append(System.getProperty(LINE_SEPARATOR));
        }
    }

    private void saveCurrency(List<CurrencySyncDto> list) {
        try {
            StringJoiner persistValue = new StringJoiner(",", "[", "]");

            list.forEach(value -> {
                log.info(CURRENCY + value.getId() + IS_INPROCESS);

                Currency entity = new Currency();
                entity.setActive(value.isActive() ? '1' : '0');
                entity.setCode(value.getCode());
                entity.setIsoCode(value.getIsoCode());
                entity.setCurrencyName(value.getCurrencyName());
                entity.setCurrencyMinorUnit(value.getCurrencyMinorUnit());
                entity.setDeleted(value.getDeleted());
                entity.setCreatedBy(getCreatedBy());
                entity.setCreatedOn(getCurrentTime());
                entity.setUpdatedBy(getCreatedBy());
                entity.setUpdatedOn(getCurrentTime());

                currencyRepository.saveAndFlush(entity);

                log.info(CURRENCY + value.getId() + PROCESSED);
            });

            persistValue.add(COUNT + list.size());
            successData.append(CURRENCY).append(persistValue).append(System.getProperty(LINE_SEPARATOR));

        } catch (Exception e) {
            log.error("Currency not persist" + e);
            failedData.append(CURRENCY).append(e).append(System.getProperty(LINE_SEPARATOR));
        }
    }


    private void saveState(List<StateDto> list) {
        try {
            StringJoiner persistValue = new StringJoiner(",", "[", "]");

            list.forEach(value -> {
                log.info(STATE + value.getId() + IS_INPROCESS);

                CountryState entity = new CountryState();
                entity.setActive(value.isActive() ? '1' : '0');
                entity.setCountry(getCountry(value.getCountryId()));
                entity.setCode(value.getCode());
                entity.setStateName(value.getStateName());
                entity.setCreatedBy(getCreatedBy());
                entity.setCreatedOn(getCurrentTime());
                entity.setUpdatedBy(getCreatedBy());
                entity.setUpdatedOn(getCurrentTime());

                stateRepository.saveAndFlush(entity);

                log.info(STATE + value.getId() + PROCESSED);
            });

            persistValue.add(COUNT + list.size());
            successData.append(STATE).append(persistValue).append(System.getProperty(LINE_SEPARATOR));

        } catch (Exception e) {
            log.error("State not persist" + e);
            failedData.append(STATE).append(e).append(System.getProperty(LINE_SEPARATOR));
        }
    }


    private void saveCountry(List<CountrySyncDto> merchantGroupList) {
        try {
            StringJoiner persistValue = new StringJoiner(",", "[", "]");

            merchantGroupList.forEach(value -> {
                log.info(COUNTRY + value.getId() + IS_INPROCESS);

                Country entity = new Country();
                entity.setCurrency(getCurrency(value.getCurrencyId()));
                entity.setActive(value.isActive() ? '1' : '0');
                entity.setCode(value.getCode());
                entity.setCountryName(value.getCountryName());
                entity.setIsoCode(value.getIsoCode());
                entity.setShortCode(value.getShortCode());
                entity.setIsdCode(value.getIsdCode());
                entity.setCreatedBy(getCreatedBy());
                entity.setCreatedOn(getCurrentTime());
                entity.setUpdatedBy(getCreatedBy());
                entity.setUpdatedOn(getCurrentTime());

                countryRepository.saveAndFlush(entity);

                log.info(COUNTRY + value.getId() + PROCESSED);
            });

            persistValue.add(COUNT + merchantGroupList.size());
            successData.append(COUNTRY)
                    .append(persistValue)
                    .append(System.getProperty(LINE_SEPARATOR));

        } catch (Exception e) {
            log.error("Country not persist" + e);
            e.printStackTrace();

            failedData.append(COUNTRY)
                    .append(e)
                    .append(System.getProperty(LINE_SEPARATOR));
        }
    }


    private void saveAcquirerMapping(List<AcquirerMappingSyncDto> list) {
        try {
            StringJoiner persistValue = new StringJoiner(",", "[", "]");

            list.forEach(value -> {
                log.info(ACQUIRER_MAPPING + value.getId() + IS_INPROCESS);

                AcquirerMapping entity = new AcquirerMapping();
                entity.setLocationId(value.getLocationId());
                entity.setMerchantId(value.getMerchantId());
                entity.setDeviceId(value.getDeviceId());
                entity.setAcquirerIdConfigId(value.getAcquirerIdConfigId());
                entity.setPaymentMethodId(value.getPaymentMethodId());
                entity.setDeleted(value.getDeleted());
                entity.setActive(value.getActive());
                entity.setCreatedBy(getCreatedBy());
                entity.setCreatedOn(getCurrentTime());
                entity.setUpdatedBy(getCreatedBy());
                entity.setUpdatedOn(getCurrentTime());

                acqRepository.saveAndFlush(entity);

                log.info(ACQUIRER_MAPPING + value.getId() + PROCESSED);
            });

            persistValue.add(COUNT + list.size());
            successData.append(ACQUIRER_MAPPING).append(persistValue).append(System.getProperty(LINE_SEPARATOR));

        } catch (Exception e) {
            log.error("AcquirerMapping not persist" + e);
            failedData.append(ACQUIRER_MAPPING).append(e).append(System.getProperty(LINE_SEPARATOR));
        }
    }

    /*
    private void saveBinMaster(List<BinMasterDto> dto) {
        try {
            StringJoiner persistValue = new StringJoiner(",", "[", "]");

            dto.forEach(value -> {
                log.info(BIN_MASTER + value.getId() + IS_INPROCESS);

                BinMaster entity = ObjectMapper.mapToEntity(value, BinMaster.class);
                entity.setCreatedBy(getCreatedBy());
                entity.setCreatedOn(getCurrentTime());
                entity.setUpdatedBy(getCreatedBy());
                entity.setUpdatedOn(getCurrentTime());

                binMasterRepository.saveAndFlush(entity);

                log.info(BIN_MASTER + value.getId() + PROCESSED);
            });

            persistValue.add(COUNT + dto.size());
            successData.append(BIN_MASTER).append(persistValue).append(System.getProperty(LINE_SEPARATOR));

        } catch (Exception e) {
            log.error("BinMaster not persist" + e);
            failedData.append(BIN_MASTER).append(e).append(System.getProperty(LINE_SEPARATOR));
        }
    }

    private void saveBinTable(List<BinTableDto> dto) {
        try {
            StringJoiner persistValue = new StringJoiner(",", "[", "]");

            dto.forEach(value -> {
                log.info(BIN_TABLE + value.getId() + IS_INPROCESS);

                BinTable entity = ObjectMapper.mapToEntity(value, BinTable.class);
                entity.setBinMasterId(value.getBinMaster());
                entity.setCreatedBy(getCreatedBy());
                entity.setCreatedOn(getCurrentTime());
                entity.setUpdatedBy(getCreatedBy());
                entity.setUpdatedOn(getCurrentTime());

                binTableRepository.saveAndFlush(entity);

                log.info(BIN_TABLE + value.getId() + PROCESSED);
            });

            persistValue.add(COUNT + dto.size());
            successData.append(BIN_TABLE).append(persistValue).append(System.getProperty(LINE_SEPARATOR));

        } catch (Exception e) {
            log.error("BinTable not persist" + e);
            failedData.append(BIN_TABLE).append(e).append(System.getProperty(LINE_SEPARATOR));
        }
    }

    private void saveTxnType(List<BinAccountTransactionTypeDto> dto) {
        try {
            StringJoiner persistValue = new StringJoiner(",", "[", "]");

            dto.forEach(value -> {
                log.info(BIN_ACCOUNT_TRANSACTION_TYPE + value.getId() + IS_INPROCESS);

                BinAccountTransactionType entity = ObjectMapper.mapToEntity(value, BinAccountTransactionType.class);
                entity.setCreatedBy(getCreatedBy());
                entity.setCreatedOn(getCurrentTime());
                entity.setUpdatedBy(getCreatedBy());
                entity.setUpdatedOn(getCurrentTime());
                entity.setBinAccountTypeId(value.getBinAccountType());
                entity.setTransactionTypesId(value.getTransactionTypes());

                txnTypeRepository.saveAndFlush(entity);

                log.info(BIN_ACCOUNT_TRANSACTION_TYPE + value.getId() + PROCESSED);
            });

            persistValue.add(COUNT + dto.size());
            successData.append(BIN_ACCOUNT_TRANSACTION_TYPE).append(persistValue)
                    .append(System.getProperty(LINE_SEPARATOR));

        } catch (Exception e) {
            log.error("BinAccountTransactionType not persist" + e);
            failedData.append(BIN_ACCOUNT_TRANSACTION_TYPE).append(e).append(System.getProperty(LINE_SEPARATOR));
        }
    }

    private void saveTypeMaster(List<BinAccountTypeMasterDto> dto) {
        try {
            StringJoiner persistValue = new StringJoiner(",", "[", "]");

            dto.forEach(value -> {
                log.info(BIN_ACCOUNT_TYPE_MASTER + value.getId() + IS_INPROCESS);

                BinAccountTypeMaster entity = ObjectMapper.mapToEntity(value, BinAccountTypeMaster.class);
                entity.setCreatedBy(getCreatedBy());
                entity.setCreatedOn(getCurrentTime());
                entity.setUpdatedBy(getCreatedBy());
                entity.setUpdatedOn(getCurrentTime());

                typeMasterRepository.saveAndFlush(entity);

                log.info(BIN_ACCOUNT_TYPE_MASTER + value.getId() + PROCESSED);
            });

            persistValue.add(COUNT + dto.size());
            successData.append(BIN_ACCOUNT_TYPE_MASTER).append(persistValue)
                    .append(System.getProperty(LINE_SEPARATOR));

        } catch (Exception e) {
            log.error("BinAccountTypeMaster not persist" + e);
            failedData.append(BIN_ACCOUNT_TYPE_MASTER).append(e).append(System.getProperty(LINE_SEPARATOR));
        }
    }

    private void saveType(List<BinAccountTypeDto> dto) {
        try {
            StringJoiner persistValue = new StringJoiner(",", "[", "]");

            dto.forEach(value -> {
                log.info(BIN_ACCOUNT_TYPE + value.getId() + IS_INPROCESS);

                BinAccountType entity = ObjectMapper.mapToEntity(value, BinAccountType.class);
                entity.setCreatedBy(getCreatedBy());
                entity.setCreatedOn(getCurrentTime());
                entity.setUpdatedBy(getCreatedBy());
                entity.setUpdatedOn(getCurrentTime());
                entity.setBinAccountTypeMasterId(value.getBinAccountTypeMaster());
                entity.setBinTableId(value.getBinTable());

                typeRepository.saveAndFlush(entity);

                log.info(BIN_ACCOUNT_TYPE + value.getId() + PROCESSED);
            });

            persistValue.add(COUNT + dto.size());
            successData.append(BIN_ACCOUNT_TYPE).append(persistValue)
                    .append(System.getProperty(LINE_SEPARATOR));

        } catch (Exception e) {
            log.error("BinAccountType not persist" + e);
            failedData.append(BIN_ACCOUNT_TYPE).append(e).append(System.getProperty(LINE_SEPARATOR));
        }
    }

*/
    private void saveDeviceModel(List<DeviceModelDto> dto) {
        try {
            StringJoiner persistValue = new StringJoiner(",", "[", "]");

            dto.forEach(value -> {
                log.info(DEVICE_MODEL + value.getId() + IS_INPROCESS);

                DeviceModel entity = new DeviceModel();
                entity.setDeviceTypeId(value.getDeviceTypeId());
                entity.setModelName(value.getModelName());
                entity.setCreatedBy(getCreatedBy());
                entity.setCreatedOn(getCurrentTime());
                entity.setUpdatedBy(getCreatedBy());
                entity.setUpdatedOn(getCurrentTime());

                deviceModelRepository.saveAndFlush(entity);

                log.info(DEVICE_MODEL + value.getId() + PROCESSED);
            });

            persistValue.add(COUNT + dto.size());
            successData.append(DEVICE_MODEL).append(persistValue).append(System.getProperty(LINE_SEPARATOR));

        } catch (Exception e) {
            log.error("Device Model not persist" + e);
            failedData.append(DEVICE_MODEL).append(e).append(System.getProperty(LINE_SEPARATOR));
        }
    }


    private void saveDeviceModelConfiguration(List<DeviceModelConfigurationDto> dto) {
        try {
            StringJoiner persistValue = new StringJoiner(",", "[", "]");

            dto.forEach(value -> {
                log.info("Device Model Configuration :" + value.getId() + IS_INPROCESS);

                DeviceModelConfiguration entity = new DeviceModelConfiguration();
                entity.setDeviceModelId(value.getDeviceModelId());
                entity.setVersion(value.getVersion());
                entity.setConfigurationData(value.getConfigurationData());
                entity.setEmvData(value.getEmvData());
                entity.setActive(value.getActive());
                entity.setCreatedBy(getCreatedBy());
                entity.setCreatedOn(getCurrentTime());
                entity.setUpdatedBy(getCreatedBy());
                entity.setUpdatedOn(getCurrentTime());

                deviceModelConfiguratonRepository.saveAndFlush(entity);

                log.info("Device Model Configuration :" + value.getId() + PROCESSED);
            });

            persistValue.add(COUNT + dto.size());
            successData.append("Device Model Configuration:").append(persistValue)
                    .append(System.getProperty(LINE_SEPARATOR));

        } catch (Exception e) {
            log.error("Device Model configuration not persist" + e);
            failedData.append("Device Model configuration :").append(e)
                    .append(System.getProperty(LINE_SEPARATOR));
        }
    }


    private void saveTerminalModelConfiguration(List<TerminalModelAtmDto> list) {
        try {
            StringJoiner persistValue = new StringJoiner(",", "[", "]");

            List<TerminalModel> terminalModels = list.stream()
                    .map(dto -> {
                        TerminalModel model = terminalModelMapper.toEntity(dto);
                        persistValue.add(model.getId().toString());
                        return model;
                    }).toList();

            terminalModelRepository.saveAll(terminalModels);
            log.info("Terminal Model had persist ");

        } catch (Exception exception) {
            log.info("Terminal Model had not persist ");
        }
    }


    private void saveTerminalVendorConfiguration(List<TerminalVendorDto> list) {
        try {
            StringJoiner persistValue = new StringJoiner(",", "[", "]");

            List<TerminalVendor> terminalVendors = list.stream()
                    .map(dto -> {
                        TerminalVendor vendor = terminalVendorMapper.toEntity(dto);
                        persistValue.add(vendor.getId().toString());
                        return vendor;
                    }).toList();

            terminalVendorRepository.saveAll(terminalVendors);
            log.info("Terminal Vendor persist ");

        } catch (Exception exception) {
            log.info("Terminal Vendor not persist ");
        }
    }


    private void saveTerminalSitingConfiguration(List<TerminalSitingDto> list) {
        try {
            StringJoiner persistValue = new StringJoiner(",", "[", "]");

            List<TerminalSiting> terminalSitings = list.stream()
                    .map(dto -> {
                        TerminalSiting siting = terminalSitingMapper.toEntity(dto);
                        persistValue.add(siting.getId().toString());
                        return siting;
                    }).toList();

            terminalSitingRepository.saveAll(terminalSitings);
            log.info("Terminal Siting persist ");

        } catch (Exception e) {
            log.info("Terminal Siting not persist ");
        }
    }


    private void saveTerminalTypConfiguration(List<TerminalTypeDto> list) {
        try {
            StringJoiner persistValue = new StringJoiner(",", "[", "]");

            List<TerminalTypeEntity> terminalTypes = list.stream()
                    .map(dto -> {
                        TerminalTypeEntity entity = terminalTypeMapper.toEntity(dto);
                        persistValue.add(entity.getId().toString());
                        return entity;
                    }).toList();

            terminalTypeRepository.saveAll(terminalTypes);
            log.info("Terminal Type persist ");

        } catch (Exception e) {
            log.info("Terminal Type not persist ");
        }
    }

    private void saveLookupValue(List<LookupValueDto> lookupValue) {
        try {
            StringJoiner persistValue = new StringJoiner(",", "[", "]");

            lookupValue.forEach(value -> {
                LookupValue entity = new LookupValue();
                entity.setId(value.getId());
                entity.setValue(value.getValue());
                entity.setModifiable(value.getModifiable());
                entity.setDescription(value.getDescription());
                entity.setLookupType(value.getLookupTypeId());
                entity.setActive(value.getActive());
                entity.setCreatedBy(getCreatedBy());
                entity.setCreatedOn(getCurrentTime());
                entity.setUpdatedBy(getCreatedBy());
                entity.setUpdatedOn(getCurrentTime());

                lookupValueRepository.saveAndFlush(entity);

                persistValue.add(entity.getId().toString());
            });

            log.info("LookupValue had persist ");

        } catch (Exception e) {
            log.error("LookupValue not persist" + e);
        }
    }


    private void saveLookupType(List<LookupTypeDto> lookupType) {
        try {
            StringJoiner persistValue = new StringJoiner(",", "[", "]");

            lookupType.forEach(value -> {
                LookupType entity = new LookupType();
                entity.setDescription(value.getDescription());
                entity.setName(value.getName());
                entity.setModifiable(value.getModifiable());
                entity.setCreatedBy(getCreatedBy());
                entity.setCreatedOn(getCurrentTime());
                entity.setUpdatedBy(getCreatedBy());
                entity.setUpdatedOn(getCurrentTime());

                lookupTypeRepository.saveAndFlush(entity);

                persistValue.add(entity.getId().toString());
            });

            log.info("LookupType had persist ");

        } catch (Exception e) {
            log.error("LookupType not persist" + e);
        }
    }


//    private void saveHolidayCalendar(List<HolidayCalenderSyncDto> list) {
//        try {
//            StringJoiner persistValue = new StringJoiner(",", "[", "]");
//
//            list.forEach(value -> {
//                log.info(HOLIDAY_CALENDER + value.getId() + IS_INPROCESS);
//
//                HolidayCalender entity = ObjectMapper.mapToEntity(value, HolidayCalender.class);
//                entity.setCreatedBy(getCreatedBy());
//                entity.setCreatedOn(getCurrentTime());
//                entity.setUpdatedBy(getCreatedBy());
//                entity.setUpdatedOn(getCurrentTime());
//
//                holidayHelper.saveAndFlush(entity);
//
//                log.info(HOLIDAY_CALENDER + value.getId() + PROCESSED);
//            });
//
//            persistValue.add(COUNT + list.size());
//            successData.append(HOLIDAY_CALENDER).append(persistValue)
//                    .append(System.getProperty(LINE_SEPARATOR));
//
//        } catch (Exception e) {
//            log.error(HOLIDAY_CALENDER + " not persist" + e);
//            failedData.append(HOLIDAY_CALENDER).append(e).append(System.getProperty(LINE_SEPARATOR));
//        }
//    }


    private MerchantInstitution getMerchantInstitution(Integer id) {
        MerchantInstitution entity = new MerchantInstitution();
        entity.setId(id);
        return entity;
    }

    private Institution getInstitution(Integer id) {
        Institution entity = new Institution();
        entity.setId(id);
        return entity;
    }

    private Currency getCurrency(Integer id) {
        Currency entity = new Currency();
        entity.setId(id);
        return entity;
    }

    private Country getCountry(Integer id) {
        Country entity = new Country();
        entity.setId(id);
        return entity;
    }

    private CountryState getCountryState(Integer id) {
        CountryState entity = new CountryState();
        entity.setId(id);
        return entity;
    }

    private Merchant getMerchant(Integer id) {
        Merchant merchant = new Merchant();
        merchant.setId(id);
        return merchant;
    }

    private Location getLocation(Integer id) {
        Location location = new Location();
        location.setId(id);
        return location;
    }

    private DeviceType getDeviceType(Integer id) {
        DeviceType type = new DeviceType();
        type.setId(id);
        return type;
    }

    public Timestamp getSytemCurrentTime() {
        return new Timestamp(new Date().getTime());
    }

    public Timestamp getCurrentTime() {
        return currentdate;
    }

    public Timestamp getCurrentTime1() {
        return addTimeBySeconds(getSytemCurrentTime(), 10);
    }

    public Timestamp addTimeBySeconds(Timestamp date, int sec) {
        log.info("before update:" + date);

        Calendar calendar = Calendar.getInstance();
        calendar.setTimeInMillis(date.getTime());
        calendar.add(Calendar.SECOND, sec);

        Date changedDate = calendar.getTime();
        log.info("after update " + sec + " second ..:" + changedDate);

        return new Timestamp(calendar.getTime().getTime());
    }

    private Integer getCreatedBy() {
        return 1;
    }

}
