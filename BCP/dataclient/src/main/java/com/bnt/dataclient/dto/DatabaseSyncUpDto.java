package com.bnt.dataclient.dto;

import com.bnt.dataclient.atm.dto.*;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

import java.util.List;

@Setter
@Getter
@ToString
@JsonInclude(JsonInclude.Include.NON_EMPTY)
public class DatabaseSyncUpDto {

    @JsonProperty("devicetype")
    private List<DeviceTypeSyncDto> devicetype;

    @JsonProperty("device")
    private List<DeviceSyncDto> device;

    @JsonProperty("country")
    private List<CountrySyncDto> country;

    @JsonProperty("merchant-code-mapping")
    private List<MerchantCodeMappingSyncDto> merchantCodeMapping;

    @JsonProperty("merchant")
    private List<MerchantSyncDto> merchant;

    @JsonProperty("merchant-acquirer")
    private List<MerchantAcquirerSyncDto> merchantAcquirer;

    @JsonProperty("location")
    private List<LocationSyncDto> location;

    @JsonProperty("currency")
    private List<CurrencySyncDto> currency;

    @JsonProperty("state")
    private List<StateDto> state;

    @JsonProperty("acquirer-id-config")
    private List<AcquirerIdConfigSyncDto> acquirerIdConfig;

    @JsonProperty("merchantins")
    private List<MerchantGroupSyncDto> merchantins;

    @JsonProperty("acquirer-mapping")
    private List<AcquirerMappingSyncDto> acquirerMapping;

//    @JsonProperty("bin-data")
//    private BinData binData;

    @JsonProperty("institution")
    private List<InstitutionDto> institution;

    @JsonProperty("institutionDetail")
    private List<InstitutionDetailDto> institutionDetail;

    @JsonProperty("lookupValue")
    private List<LookupValueDto> lookupValueDto;

    @JsonProperty("lookupType")
    private List<LookupTypeDto> lookupTypeDto;

    @JsonProperty("deviceModel")
    private List<DeviceModelDto> deviceModelDto;

    @JsonProperty("deviceModelConfiguration")
    private List<DeviceModelConfigurationDto> deviceModelConfigurationDto;

    @JsonProperty("terminalType")
    private List<TerminalTypeDto> terminalTypeDto;

    @JsonProperty("terminalSiting")
    private List<TerminalSitingDto> terminalSitingDto;

    @JsonProperty("terminalVendor")
    private List<TerminalVendorDto> terminalVendorDto;

    @JsonProperty("terminalModel")
    private List<TerminalModelAtmDto> terminalModelDto;

    @JsonProperty("atmMerchat")
    private List<AtmMerchantDto> atmMerchant;

    @JsonProperty("region")
    private List<RegionDto> region;

    @JsonProperty("terminalTag")
    private List<TerminalTagDto> terminalTag;

    @JsonProperty("tag")
    private List<TagDto> tag;

//    @JsonProperty("holidayCalendar")
//    private List<HolidayCalenderSyncDto> holidayCalendar;

}
