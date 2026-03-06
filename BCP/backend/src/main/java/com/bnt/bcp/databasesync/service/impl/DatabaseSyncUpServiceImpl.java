package com.bnt.bcp.databasesync.service.impl;

import com.bnt.bcp.databasesync.dto.*;
import com.bnt.bcp.databasesync.dto.DeviceModelConfigurationDto;
import com.bnt.bcp.databasesync.dto.DeviceModelDto;
import com.bnt.bcp.databasesync.dto.LookupTypeDto;
import com.bnt.bcp.databasesync.dto.LookupValueDto;
import com.bnt.bcp.databasesync.mapper.*;
import com.bnt.bcp.databasesync.repository.DatabaseSyncUpRepository;
import com.bnt.bcp.databasesync.service.DatabaseSyncUpService;
import com.bnt.bcp.dto.*;
import com.bnt.bcp.entity.AtmOptionEntity;
import com.bnt.bcp.entity.Currency;
import com.bnt.bcp.entity.LocationAtm;
import com.bnt.bcp.entity.Terminal;
import com.bnt.bcp.repository.AtmOptionRepository;
import com.bnt.bcp.repository.CurrencyRepository;
import com.bnt.bcp.repository.LocationAtmRepository;
import com.bnt.bcp.repository.TerminalRepository;
import com.bnt.bcp.service.CountryService;
import com.bnt.bcp.util.RippsUtility;
import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class DatabaseSyncUpServiceImpl implements DatabaseSyncUpService {

    private static final Logger logger = LogManager.getLogger(DatabaseSyncUpServiceImpl.class);

    @Autowired
    private DatabaseSyncUpRepository databaseSynUpRepository;

    @Autowired
    private MerchantSyncMapper merchantSyncMapper;

    @Autowired
    private MerchantGroupSyncMapper merchantGroupMapper;

    @Autowired
    private LocationSyncMapper locationSyncMapper;

    @Autowired
    private LocationAtmRepository locationAtmRepository;

    @Autowired
    private DeviceTypeSyncMapper deviceTypeSyncMapper;

    @Autowired
    private DeviceSyncMapper deviceSyncMapper;

    @Autowired
    private CountrySyncMapper countryMapper;

    @Autowired
    private CountryStateSyncMapper countryStateMapper;

    @Autowired
    private CurrencySyncMapper currencyMapper;

    @Autowired
    private AcquirerMappingSyncMapper acquirerMappingSyncMapper;

    @Autowired
    private AcquirerIdConfigSyncMapper acquirerIdConfigMapper;

    @Autowired
    private InstitutionSyncMapper institutionMapper;

    @Autowired
    private InstitutionDetailSyncMapper institutionDetailMapper;

    @Autowired
    private LookupTypeSyncMapper lookupTypeMapper;

    @Autowired
    private LookupValueSyncMapper lookupValueMapper;

    @Autowired
    private DeviceModelSyncMapper deviceModelMapper;

    @Autowired
    private DeviceModelConfigurationSyncMapper deviceModelConfigurationMapper;

    @Autowired
    private RegionSyncMapper regionMapper;

    @Autowired
    private TerminalVendorSyncMapper terminalVendorMapper;

    @Autowired
    private TerminalTypeSyncMapper terminalTypeMapper;

    @Autowired
    private TerminalSitingSyncMapper terminalSitingMapper;

    @Autowired
    private TerminalTagSyncMapper terminalTagMapper;

    @Autowired
    private TagSyncMapper tagMapper;

    @Autowired
    private DetailSyncUpMapper detailSyncUpMapper;

    @Autowired
    private AtmOptionRepository atmOptionRepository;

    @Autowired
    private TerminalRepository terminalRepository;

    @Autowired
    private CurrencyRepository currencyRepository;

    @Autowired
    private CountryService countryService;

    @Value("${active.project}")
    private String project;

    @Override
    public DatabaseSyncUpDto getDataFromSwitch(FilterDataDto filterDataDto) {
        DatabaseSyncUpDto databaseSyncUpDto = new DatabaseSyncUpDto();
        getData(databaseSyncUpDto, filterDataDto);
        //databaseSyncUpDto.setHolidayCalendar(getHolidayCalendar(filterDataDto));
        logger.info(databaseSyncUpDto);
        return databaseSyncUpDto;
    }

    public void getData(DatabaseSyncUpDto databaseSyncUpDto, FilterDataDto filterDataDto) {
        databaseSyncUpDto.setMerchant(getMerchantData(filterDataDto));
        databaseSyncUpDto.setMerchantins(getMerchantGroupData(filterDataDto));
        databaseSyncUpDto.setLocation(getLocationData(filterDataDto));
        databaseSyncUpDto.setDevicetype(getDeviceTypeData(filterDataDto));
        databaseSyncUpDto.setDevice(getDeviceData(filterDataDto));
        databaseSyncUpDto.setCountry(getCountryData(filterDataDto));
        databaseSyncUpDto.setState(getState(filterDataDto));
        databaseSyncUpDto.setCurrency(getCurrency(filterDataDto));
        databaseSyncUpDto.setAcquirerIdConfig(getAcquirerIdConfig(filterDataDto));
        databaseSyncUpDto.setAcquirerMapping(getAcquirerMapping(filterDataDto));
        //databaseSyncUpDto.setBinData(getBinTable(filterDataDto));
        databaseSyncUpDto.setInstitution(getInstitution(filterDataDto));
        databaseSyncUpDto.setInstitutionDetail(getInstitutionDetail(filterDataDto));
        databaseSyncUpDto.setLookupTypeDto(getLookupType(filterDataDto));
        databaseSyncUpDto.setLookupValueDto(getLookupValue(filterDataDto));
        databaseSyncUpDto.setDeviceModelDto(getDeviceModel(filterDataDto));
        databaseSyncUpDto.setDeviceModelConfigurationDto(getDeviceModelConfiguration(filterDataDto));
    }

    @Override
    public DatabaseSyncUpDto getDataFromHSM(FilterDataDto filterDataDto) {
        DatabaseSyncUpDto databaseSyncUpDto = new DatabaseSyncUpDto();
        databaseSyncUpDto.setMerchant(getMerchantData(filterDataDto));
        databaseSyncUpDto.setLocation(getLocationData(filterDataDto));
        if (RippsUtility.isAtm(project)) {
            databaseSyncUpDto.setDevice(getDeviceDataHsm(filterDataDto));
        } else {
            databaseSyncUpDto.setDevice(getDeviceData(filterDataDto));
        }
        if (RippsUtility.isAtm(project)) {
            databaseSyncUpDto.setTerminalVendorDto(getTerminalVendorCnfiguration(filterDataDto));
        }
        logger.info(databaseSyncUpDto);
        return databaseSyncUpDto;
    }

    @Override
    public DatabaseSyncUpDto getDataFromAtm(FilterDataDto filterDataDto) {
        DatabaseSyncUpDto databaseSyncUpDto = new DatabaseSyncUpDto();
        databaseSyncUpDto.setAtmMerchant(getMerchantAtmData(filterDataDto));
        databaseSyncUpDto.setMerchantins(getMerchantGroupData(filterDataDto));
        databaseSyncUpDto.setLocation(getLocationData(filterDataDto));
        databaseSyncUpDto.setDevice(getDeviceDataAtm(filterDataDto));
        databaseSyncUpDto.setCountry(getCountryData(filterDataDto));
        databaseSyncUpDto.setCurrency(getCurrency(filterDataDto));
        databaseSyncUpDto.setTerminalModelDto(getTerminalModelCnfiguration(filterDataDto));
        databaseSyncUpDto.setTerminalSitingDto(getTerminalSitingCnfiguration(filterDataDto));
        databaseSyncUpDto.setTerminalTypeDto(getTerminalTypeCnfiguration(filterDataDto));
        databaseSyncUpDto.setTerminalVendorDto(getTerminalVendorCnfiguration(filterDataDto));
        databaseSyncUpDto.setRegion(getRegion(filterDataDto));
        databaseSyncUpDto.setTag(getTag(filterDataDto));
        databaseSyncUpDto.setTerminalTag(getTerminalTag(filterDataDto));
        return databaseSyncUpDto;
    }

    private List<MerchantSyncDto> getMerchantData(FilterDataDto filterDataDto) {
        return databaseSynUpRepository.getMerchantData(filterDataDto).stream().map(value -> {
            MerchantSyncDto merchantDto = merchantSyncMapper.toDto(value);
            merchantDto.setMerchantGroup(value.getMerchantInstitution().getId());
            merchantDto.getMerchantDetail().setCountryId(value.getMerchantDetail().getCountry().getId());
            merchantDto.getMerchantDetail().setCountryCode(value.getMerchantDetail().getCountry().getCode());
            merchantDto.getMerchantDetail().setState(value.getMerchantDetail().getCountryState().getId());
            return merchantDto;
        }).toList();
    }

    private List<AtmMerchantDto> getMerchantAtmData(FilterDataDto filterDataDto) {
        return databaseSynUpRepository.getMerchantData(filterDataDto).stream().map(value -> {
            AtmMerchantDto merchantDto = new AtmMerchantDto();
            merchantDto.setCode(value.getCode());
            merchantDto.setDescription(value.getDescription());
            merchantDto.setId(value.getId());
            merchantDto.setLocked(value.getLocked());
            merchantDto.setMerchantInstitution(value.getMerchantInstitution().getId());
            merchantDto.setName(value.getName());
            merchantDto.setDeleted(value.getDeleted());
            AtmMerchantOptionDto option = new AtmMerchantOptionDto();
            AtmOptionEntity atmOptionEntity = atmOptionRepository.findByMerchantId(value.getId());
            option.setDccFlag(atmOptionEntity.getDccFlag());
            option.setId(atmOptionEntity.getId());
            option.setMasterKeyExpiryTimeUnit(atmOptionEntity.getMasterKeyExpiryTimeUnit());
            option.setMasterKeyExpiryValue(atmOptionEntity.getMasterKeyExpiryValue());
            option.setPinkeyExpiryPeriod(atmOptionEntity.getPinKeyExpiryPeriod());
            option.setPinkeyExpiryTimeUnit(atmOptionEntity.getPinKeyExpiryTimeUnit());
            Optional<Currency> currency = currencyRepository.findByCode(atmOptionEntity.getCurrency());
            if (currency.isPresent()) {
                option.setCurrency(currency.get().getId());
            } else {
                option.setCurrency(null);
            }

            merchantDto.setAtmOption(option);
            DetailSyncDto detail = detailSyncUpMapper.toDto(value.getMerchantDetail());
            detail.setCountryId(value.getMerchantDetail().getCountry().getId());
            merchantDto.setAddressDetail(detail);
            return merchantDto;
        }).toList();
    }

    private List<MerchantGroupSyncDto> getMerchantGroupData(FilterDataDto filterDataDto) {
        return databaseSynUpRepository.getMerchantInstitutionData(filterDataDto).stream().map(value -> {
            MerchantGroupSyncDto dto = merchantGroupMapper.toDto(value);
            dto.setInstitutionId(value.getInstitution().getId());
            if (value.getAcquirer() != null) {
                dto.setAcquirerId(value.getAcquirer().getId());
            } else {
                dto.setAcquirerId(null);
            }
            dto.getMerchantInstitutionDetail().setCountryId(value.getMerchantInstitutionDetail().getCountry().getId());
            dto.getMerchantInstitutionDetail().setState(value.getMerchantInstitutionDetail().getCountryState().getId());
            return dto;
        }).toList();
    }

    private List<LocationSyncDto> getLocationData(FilterDataDto filterDataDto) {
        return databaseSynUpRepository.getLocationData(filterDataDto).stream().map(value -> {
            LocationSyncDto dto = locationSyncMapper.toDto(value);
            dto.setMerchantId(value.getMerchant().getId());
            dto.getLocationDetail().setCountryId(value.getLocationDetail().getCountry().getId());
            dto.getLocationDetail().setCountryCode(value.getLocationDetail().getCountry().getCode());
            dto.getLocationDetail().setState(value.getLocationDetail().getCountryState().getId());
            dto.getLocationDetail().setLatitude(String.valueOf(value.getLatitude()));
            dto.getLocationDetail().setLongitude(String.valueOf(value.getLongitude()));
            if (RippsUtility.isAtm(project)) {
                LocationAtm locationAtm = locationAtmRepository.findByLocationId(value.getId()).get();
                dto.setRegion(locationAtm.getRegion());
                dto.setSubLocation(locationAtm.getSubLocation());
                dto.setParentLocationId(locationAtm.getParentLocationId());
            }
            return dto;
        }).toList();
    }

    private List<DeviceTypeSyncDto> getDeviceTypeData(FilterDataDto filterDataDto) {
        return databaseSynUpRepository.getDeviceTypeData(filterDataDto).stream().map(value -> {
            DeviceTypeSyncDto dto = deviceTypeSyncMapper.toDto(value);
            return dto;
        }).toList();
    }

    private List<DeviceSyncDto> getDeviceDataAtm(FilterDataDto filterDataDto) {
        return databaseSynUpRepository.getDeviceData(filterDataDto).stream().map( value -> {
            DeviceSyncDto dto = deviceSyncMapper.toDto(value);
            dto.setLocationId(value.getLocation());
            return dto;
        }).toList();
    }

    private List<DeviceSyncDto> getDeviceDataHsm(FilterDataDto filterDataDto) {
        return databaseSynUpRepository.getDeviceData(filterDataDto).stream().map( value -> {
            DeviceSyncDto dto = deviceSyncMapper.toDto(value);
            dto.setRkFlag(value.getTerminal().getRklFlag());
            return dto;
        }).toList();
    }

    private List<DeviceSyncDto> getDeviceData(FilterDataDto filterDataDto) {
        return databaseSynUpRepository.getDeviceData(filterDataDto).stream().map(value -> {
            DeviceSyncDto dto = deviceSyncMapper.toDto(value);
            Terminal terminal = terminalRepository.findById(value.getId()).get();
            if (terminal.getBranchSortCode() != null) {
                dto.setBranchSortCode(terminal.getBranchSortCode().toString());
            } else {
                dto.setBranchSortCode(null);
            }
            if (terminal.getTerminalModel() != null) {
                dto.setTerminalType(terminal.getTerminalModel().getType().getType());
            }

            dto.setTerminal(null);
            dto.setMerchantId(value.getMerchant());
            dto.setLocationId(value.getLocation());
            dto.setDeviceType(value.getType());
            return dto;
        }).toList();
    }

    private List<CountrySyncDto> getCountryData(FilterDataDto filterDataDto) {
        return databaseSynUpRepository.getCountry(filterDataDto).stream().map(value -> {
            CountrySyncDto dto = countryMapper.toDto(value);
            dto.setCurrencyId(value.getCurrency().getId());
            return dto;
        }).toList();
    }

    private List<StateDto> getState(FilterDataDto filterDataDto) {
        return databaseSynUpRepository.getCountryState(filterDataDto).stream().map(value -> {
            StateDto dto = countryStateMapper.toDto(value);
            dto.setCountryId(value.getCountry().getId());
            return dto;
        }).toList();
    }

    private List<CurrencySyncDto> getCurrency(FilterDataDto filterDataDto) {
        return databaseSynUpRepository.getCurrency(filterDataDto).stream().map(value -> {
            CurrencySyncDto dto = currencyMapper.toDto(value);
            dto.setId(value.getId());
            dto.setDeleted(value.getDeleted());
            return dto;
        }).toList();
    }

    private List<AcquirerIdConfigSyncDto> getAcquirerIdConfig(FilterDataDto filterDataDto) {
        return databaseSynUpRepository.getAcquirerIdConfig(filterDataDto).stream().map(value -> {
            AcquirerIdConfigSyncDto dto = acquirerIdConfigMapper.toDto(value);
            dto.setCountryId(value.getCountry().getId());
            return dto;
        }).toList();
    }

    private List<AcquirerMappingSyncDto> getAcquirerMapping(FilterDataDto filterDataDto) {
        return databaseSynUpRepository.getAcquirerMapping(filterDataDto).stream().map(value -> {
            AcquirerMappingSyncDto dto = acquirerMappingSyncMapper.toDto(value);
            dto.setAcquirerIdConfigId(value.getAcquirerIdConfig());
            dto.setMerchantId(value.getMerchant());
            if (value.getDevice() != null) {
                dto.setDeviceId(value.getDevice());
            } else {
                dto.setDeviceId(null);
            }

            if (value.getLocation() != null) {
                dto.setLocationId(value.getLocation());
            } else {
                dto.setLocationId(null);
            }

            if (value.getPaymentMethod() != null) {
                dto.setPaymentMethodId(value.getPaymentMethod());
            } else {
                dto.setPaymentMethodId(null);
            }
            return dto;
        }).toList();
    }

//    private List<BinTableDto> getBinTale(FilterDataDto filterDataDto) {
//        return databaseSynUpRepository.getBinTable(filterDataDto).stream().map(value -> {
//            BinTableDto binTableDto = ObjectMapper.mapToDto(value, BinTableDto.class);
//            binTableDto.setBinMaster(value.getBinMasterId().getId());
//            return binTableDto;
//        }).toList();
//    }
//
//    private List<BinAccountTypeDto> getBinAccountType(FilterDataDto filterDataDto) {
//        return databaseSynUpRepository.getBinAccountType(filterDataDto).stream().map(value -> {
//            BinAccountTypeDto binAccountTypeDto = ObjectMapper.mapToDto(value, BinAccountTypeDto.class);
//            binAccountTypeDto.setBinAccountTypeMaster(value.getBinAccountTypeMasterId().getId());
//            binAccountTypeDto.setBinTable(value.getBinTableId().getId());
//            return binAccountTypeDto;
//        }).toList();
//    }
//
//    private List<BinAccountTransactionTypeDto> getBinAccountTransactionType(FilterDataDto filterDataDto) {
//        return databaseSynUpRepository.getBinAccountTransactionType(filterDataDto).stream().map(value -> {
//            BinAccountTransactionTypeDto binAccountTransactionTypeDto = ObjectMapper.mapToDto(value,
//                    BinAccountTransactionTypeDto.class);
//            binAccountTransactionTypeDto.setBinAccountType(value.getBinAccountTypeId().getId());
//            binAccountTransactionTypeDto.setTransactionTypes(value.getTransactionTypesId().getId());
//
//            return binAccountTransactionTypeDto;
//        }).toList();
//    }
//
//    private List<BinAccountTypeMasterDto> getBinAccountTypeMaster(FilterDataDto filterDataDto) {
//        return databaseSynUpRepository.getBinAccountTypeMaster(filterDataDto).stream().map(value -> {
//            BinAccountTypeMasterDto binAccountTypeMasterDto = ObjectMapper.mapToDto(value,
//                    BinAccountTypeMasterDto.class);
//            return binAccountTypeMasterDto;
//        }).toList();
//    }
//
//    private List<BinMasterDto> getBinMaster(FilterDataDto filterDataDto) {
//        return databaseSynUpRepository.getBinMaster(filterDataDto).stream().map(value -> {
//            BinMasterDto binAccountTypeMasterDto = ObjectMapper.mapToDto(value, BinMasterDto.class);
//            return binAccountTypeMasterDto;
//        }).toList();
//    }
//
//    private BinData getBinTable(FilterDataDto filterDataDto) {
//        BinData binData = new BinData();
//        binData.setBinMasterList(getBinMaster(filterDataDto));
//        binData.setBinTableList(getBinTale(filterDataDto));
//        binData.setBinAccountTransactionTypeList(getBinAccountTransactionType(filterDataDto));
//        binData.setBinAccountTypeList(getBinAccountType(filterDataDto));
//        binData.setBinAccountTypeMasterList(getBinAccountTypeMaster(filterDataDto));
//        return binData;
//    }

    private List<InstitutionDto> getInstitution(FilterDataDto filterDataDto) {
        return databaseSynUpRepository.getInstitution(filterDataDto).stream().map(value -> {
            InstitutionDto dto = institutionMapper.toDto(value);
            dto.setCode(value.getCode());
            dto.setName(value.getName());
            dto.setDescription(value.getDescription());
            dto.setExpiryOn(value.getExpiryOn());
            dto.setActivateOn(value.getActivateOn());
            dto.setDeleted(value.getDeleted());
            dto.setLocked(value.getLocked());
            return dto;
        }).toList();
    }

    private List<InstitutionDetailDto> getInstitutionDetail(FilterDataDto filterDataDto) {
        return databaseSynUpRepository.getInstitutionDetail(filterDataDto).stream().map(value -> {
            InstitutionDetailDto dto = institutionDetailMapper.toDto(value);
            dto.setAddress1(value.getAddress1());
            dto.setAddress2(value.getAddress2());
            dto.setCity(value.getCity());
            dto.setState(value.getState());
            dto.setPostalCode(value.getPostalCode());
            dto.setCountryId(value.getCountry().getId());
            dto.setPhone(value.getPhone());
            dto.setFax(value.getFax());
            dto.setWebSite(value.getWebSite());
            dto.setInstitutionId(value.getInstitution().getId());
            return dto;
        }).toList();
    }

    private List<LookupValueDto> getLookupValue(FilterDataDto filterDataDto) {
        return databaseSynUpRepository.getLookupValue(filterDataDto).stream().map(value -> {
            LookupValueDto dto = lookupValueMapper.toDto(value);
            dto.setLookupTypeId(value.getLookupType().getId());
            return dto;
        }).toList();
    }

    private List<LookupTypeDto> getLookupType(FilterDataDto filterDataDto) {
        return databaseSynUpRepository.getLookupType(filterDataDto).stream().map(value -> {
            LookupTypeDto dto = lookupTypeMapper.toDto(value);
            return dto;
        }).toList();
    }

    private List<DeviceModelDto> getDeviceModel(FilterDataDto filterDataDto) {
        return databaseSynUpRepository.getDeviceModel(filterDataDto).stream().map(value -> {
            DeviceModelDto dto = deviceModelMapper.toDto(value);
            dto.setDeviceTypeId(value.getDeviceType().getId());
            return dto;
        }).toList();
    }

    private List<DeviceModelConfigurationDto> getDeviceModelConfiguration(FilterDataDto filterDataDto) {
        return databaseSynUpRepository.getDeviceModelConfiguration(filterDataDto).stream().map(value -> {
            DeviceModelConfigurationDto dto = deviceModelConfigurationMapper.toDto(value);
            dto.setDeviceModelId(value.getDeviceModel().getId());
            return dto;
        }).toList();
    }


    private List<RegionDto> getRegion(FilterDataDto filterDataDto) {
        return databaseSynUpRepository.getRegion(filterDataDto).stream().map(region -> {
            RegionDto regionDto = regionMapper.toDto(region);
            regionDto.setDeleted(region.getDeleted());
            return regionDto;
        }).toList();
    }

    private List<TerminalVendorDto> getTerminalVendorCnfiguration(FilterDataDto filterDataDto) {
        return databaseSynUpRepository.getTerminalVendorCnfiguration(filterDataDto).stream().map(terminalVendor -> {
            TerminalVendorDto terminalVendorDto = terminalVendorMapper.toDto(terminalVendor);
            return terminalVendorDto;
        }).toList();
    }

    private List<TerminalTypeDto> getTerminalTypeCnfiguration(FilterDataDto filterDataDto) {
        return databaseSynUpRepository.getTerminalTypeCnfiguration(filterDataDto).stream().map(terminalType -> {
            TerminalTypeDto terminalTypeDto = terminalTypeMapper.toDto(terminalType);
            return terminalTypeDto;
        }).toList();
    }

    private List<TerminalSitingDto> getTerminalSitingCnfiguration(FilterDataDto filterDataDto) {
        return databaseSynUpRepository.getTerminalSitingCnfiguration(filterDataDto).stream().map(terminalSiting -> {
            TerminalSitingDto terminalSitingDto = terminalSitingMapper.toDto(terminalSiting);
            return terminalSitingDto;
        }).toList();
    }

    private List<TerminalModelAtmDto> getTerminalModelCnfiguration(FilterDataDto filterDataDto) {
        return databaseSynUpRepository.getTerminalModelCnfiguration(filterDataDto).stream().map(value -> {
            TerminalModelAtmDto terminalModelDto = new TerminalModelAtmDto();
            terminalModelDto.setId(value.getId());
            terminalModelDto.setModelname(value.getModelname());
            terminalModelDto.setSiting(value.getSiting().getId());
            terminalModelDto.setStatus(value.getStatus());
            terminalModelDto.setType(value.getType().getId());
            terminalModelDto.setVendor(value.getVendor().getId());
            terminalModelDto.setDeleted(value.getDeleted());
            return terminalModelDto;
        }).toList();
    }

    private List<TerminalTagDto> getTerminalTag(FilterDataDto filterDataDto) {
        return databaseSynUpRepository.getTerminalTag(filterDataDto).stream().map(terminalTag -> {
            TerminalTagDto terminalTagDto = terminalTagMapper.toDto(terminalTag);
            terminalTagDto.setTerminalId(terminalTag.getTerminalId());
            terminalTagDto.setTagValue(terminalTag.getTagValue());
            return terminalTagDto;
        }).toList();
    }

    private List<TagDto> getTag(FilterDataDto filterDataDto) {
        return databaseSynUpRepository.getTag(filterDataDto).stream().map(tag -> {
            TagDto tagDto = tagMapper.toDto(tag);
            return tagDto;
        }).toList();
    }

//    private List<HolidayCalenderSyncDto> getHolidayCalendar(FilterDataDto filterDataDto) {
//        return databaseSynUpRepository.getHolidayCalendar(filterDataDto).stream().map(value -> {
//            HolidayCalenderSyncDto dto = ObjectMapper.mapToDto(value, HolidayCalenderSyncDto.class);
//            return dto;
//        }).toList();
//    }
}

