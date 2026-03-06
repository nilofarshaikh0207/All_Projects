package com.bnt.bcp.service.impl;

import com.bnt.bcp.dto.*;
import com.bnt.bcp.entity.*;
import com.bnt.bcp.mapper.LocationDetailMapper;
import com.bnt.bcp.mapper.LocationMapper;
import com.bnt.bcp.repository.*;
import com.bnt.bcp.service.LocationService;
import com.bnt.bcp.util.RippsUtility;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Slf4j
@Service
@Transactional
public class LocationServiceImpl implements LocationService {

    @Autowired
    private LocationRepository locationRepository;

    @Autowired
    private LocationDetailRepository locationDetailRepository;

    @Autowired
    private LocationAtmRepository locationAtmRepository;

    @Autowired
    private MerchantRepository merchantRepository;

    @Autowired
    private LocationMapper locationMapper;

    @Autowired
    private LocationDetailMapper locationDetailMapper;

    @Autowired
    private CountryRepository countryRepository;

    @Autowired
    private CountryStateRepository countryStateRepository;

    @Autowired
    private RegionRepository regionRepository;

    @Value("${active.project}")
    private String project;

    @Override
    public Integer createLocation(LocationDto locationDto) {

        log.info("Creating location: {}", locationDto);

        Location location = locationMapper.toEntity(locationDto);

        LocationDetailDto locationDetailDto = locationDto.getLocationDetailDto();

        LocationDetail locationDetail = locationDetailMapper.toEntity(locationDetailDto);

        if (locationDetailDto.getCountry().getId() != null) {
            log.info("Fetching country id: {}", locationDetailDto.getCountry().getId());
            Country country = countryRepository.findById(locationDetailDto.getCountry().getId())
                    .orElseThrow(() -> new RuntimeException("Country not found with id: " + locationDetailDto.getCountry().getId()));
            locationDetail.setCountry(country);
        }

        if (locationDetailDto.getCountryState().getId() != null) {
            log.info("Fetching state id: {}", locationDetailDto.getCountryState().getId());
            CountryState state = countryStateRepository.findById(locationDetailDto.getCountryState().getId())
                    .orElseThrow(() -> new RuntimeException("State not found with id: " + locationDetailDto.getCountryState().getId()));
            locationDetail.setCountryState(state);
        }

        location.setLocationDetail(locationDetail);
        locationDetail.setLocation(location);

        log.info("Fetching merchant id: {}", locationDto.getMerchant().getId());
        Merchant merchant = merchantRepository.findById(locationDto.getMerchant().getId())
                .orElseThrow(() -> new RuntimeException(
                        "Merchant not found with id: " + locationDto.getMerchant().getId()));

        location.setMerchant(merchant);
        location.setAdditionalAttribute("{}");
        location.setLatitude(locationDto.getCoordinates().getLat());
        location.setLongitude(locationDto.getCoordinates().getLng());
        location.setDeleted('0');

        if(locationDto.getLocked() == null) {
            location.setLocked('0');
        }

        Location createdLocation = locationRepository.save(location);

        log.info("Location created with ID: {}", createdLocation.getId());

        Integer locationId = createdLocation.getId();

        log.info("Checking if ATM details need to be saved for project: {}", RippsUtility.isAtm(project));
        if(RippsUtility.isAtm(project)) {
            log.info("Saving ATM details for Location ID: {}", locationId);
            saveLocationAtm(locationId, locationDto);
        }
        return locationId;
    }

    @Override
    public LocationDto getLocationById(Integer id) {

        log.info("Fetching location with id: {}", id);

        Optional<Location> locationOpt = locationRepository.findById(id);

        if (locationOpt.isEmpty()) {
            log.info("Location not found with id: {}", id);
            throw new RuntimeException("Location not found with id: " + id);
        }

        Location location = locationOpt.get();
        LocationDto locationDto = locationMapper.toDto(location);

        CoordinateDto coordinateDto = new CoordinateDto();
        coordinateDto.setLat(location.getLatitude());
        coordinateDto.setLng(location.getLongitude());
        locationDto.setCoordinates(coordinateDto);

        LocationDetailDto locationDetailDto = locationDetailMapper.toDto(location.getLocationDetail());
        locationDto.setLocationDetailDto(locationDetailDto);

        Optional<LocationAtm> locationAtmOpt = locationAtmRepository.findByLocationId(id);
        if (locationAtmOpt.isPresent()) {
            log.info("ATM details found for location id: {}", id);
            LocationAtm locationAtm = locationAtmOpt.get();
            DtoWrapper regionWrapper = new DtoWrapper();
            regionWrapper.setId(String.valueOf(locationAtm.getRegion()));
            regionWrapper.setName(regionRepository.findById(locationAtm.getRegion())
                    .map(Region::getName)
                    .orElse(""));
            locationDto.setRegion(regionWrapper);
            locationDto.setSublocation(locationAtm.getSubLocation());
            DtoWrapper parentLocationWrapper = new DtoWrapper();
            parentLocationWrapper.setId(String.valueOf(locationAtm.getParentLocationId()));
            locationDto.setParentLocationId(parentLocationWrapper);
        }

        log.info("Successfully fetched location with id: {}", id);

        return locationDto;
    }

    @Override
    public List<LocationDto> getAllLocations() {

        log.info("Fetching all locations");

        List<Location> locations = locationRepository.findAll().stream().
                filter(location -> location.getDeleted() != '1').toList();

        List<LocationDto> dtoList = locations.stream()
                .map(location -> {
                    LocationDto locationDto = locationMapper.toDto(location);
                    LocationDetailDto locationDetailDto = locationDetailMapper.toDto(location.getLocationDetail());
                    locationDto.setLocationDetailDto(locationDetailDto);

                    return locationDto;
                })
                .collect(Collectors.toList());

        log.info("Successfully fetched {} locations", dtoList.size());

        return dtoList;
    }

    @Override
    public Integer updateLocation(Integer id, LocationDto locationDto) {

        log.info("Updating location with id: {}", id);

        Optional<Location> existingLocationOpt = locationRepository.findById(id);

        if (existingLocationOpt.isEmpty()) {
            log.info("Location not found with id: {}", id);
            throw new RuntimeException("Location not found with id: " + id);
        }

        Location existingLocation = existingLocationOpt.get();

        existingLocation.setLocked(locationDto.getLocked());

        existingLocation.setDeleted(locationDto.getDeleted());

        if (locationDto.getCode() != null) {
            existingLocation.setCode(locationDto.getCode());
        }

        if (locationDto.getName() != null) {
            existingLocation.setName(locationDto.getName());
        }

        if (locationDto.getDescription() != null) {
            existingLocation.setDescription(locationDto.getDescription());
        }

        if (locationDto.getActivateOn() != null) {
            existingLocation.setActivateOn(locationDto.getActivateOn());
        }

        if (locationDto.getExpiryOn() != null) {
            existingLocation.setExpiryOn(locationDto.getExpiryOn());
        }

        if (locationDto.getPosSafetyFlag() != null) {
            existingLocation.setPosSafetyFlag(locationDto.getPosSafetyFlag());
        }

        if (locationDto.getCoordinates()!=null && locationDto.getCoordinates().getLat() != null) {
            existingLocation.setLatitude(locationDto.getCoordinates().getLat());
        }

        if (locationDto.getCoordinates()!=null && locationDto.getCoordinates().getLng() != null) {
            existingLocation.setLongitude(locationDto.getCoordinates().getLng());
        }

        if (locationDto.getMerchant()!= null) {
            Optional<Merchant> merchant = merchantRepository.findById(locationDto.getMerchant().getId());
            existingLocation.setMerchant(merchant.orElse(null));
        }

        if (existingLocation.getLocationDetail() != null) {
            LocationDetail existingDetail = existingLocation.getLocationDetail();

            LocationDetailDto locationDtoDetail = locationDto.getLocationDetailDto();

            if (locationDtoDetail.getAddress1() != null) {
                existingDetail.setAddress1(locationDtoDetail.getAddress1());
            }
            if (locationDtoDetail.getAddress2() != null) {
                existingDetail.setAddress2(locationDtoDetail.getAddress2());
            }
            if (locationDtoDetail.getCity() != null) {
                existingDetail.setCity(locationDtoDetail.getCity());
            }
            if (locationDtoDetail.getZip() != null) {
                existingDetail.setZip(locationDtoDetail.getZip());
            }
            if (locationDtoDetail.getPhone() != null) {
                existingDetail.setPhone(locationDtoDetail.getPhone());
            }
            if (locationDtoDetail.getFax() != null) {
                existingDetail.setFax(locationDtoDetail.getFax());
            }
            if (locationDtoDetail.getEmail() != null) {
                existingDetail.setEmail(locationDtoDetail.getEmail());
            }
            if (locationDtoDetail.getCountry() != null) {
                Optional<Country> country = countryRepository.findById(locationDtoDetail.getCountry().getId());
                existingDetail.setCountry(country.get());
            }

            if (locationDtoDetail.getCountryState() != null) {
                Optional<CountryState> state = countryStateRepository.findById(locationDtoDetail.getCountryState().getId());
                existingDetail.setCountryState(state.get());
            }
        }

        if (locationDto.getRegion() != null) {

            log.info("Updating ATM location details for id: {}", id);

            Optional<LocationAtm> existingLocationAtm = locationAtmRepository.findByLocationId(id);

            if (existingLocationAtm.isPresent()) {

                LocationAtm locationAtm = existingLocationAtm.get();
                Optional<Region> region = regionRepository.findById(Integer.parseInt(locationDto.getRegion().getId()));
                locationAtm.setRegion(region.get().getId());

                if (locationDto.getSublocation() != null) {
                    locationAtm.setSubLocation(locationDto.getSublocation());
                }
                if (locationDto.getParentLocationId() != null) {
                    locationAtm.setParentLocationId(Integer.valueOf(locationDto.getParentLocationId().getId()));
                }

                locationAtmRepository.save(locationAtm);

            } else {
                log.info("Saving new ATM entry for Location ID: {}", id);
                saveLocationAtm(id, locationDto);
            }
        }

        Location updatedLocation = locationRepository.save(existingLocation);

        log.info("Successfully updated location with id: {}", updatedLocation.getId());

        return updatedLocation.getId();
    }

    @Override
    public void deleteLocation(Integer id) {

        log.info("Deleting location with id: {}", id);

        Optional<Location> location = locationRepository.findById(id);

        if (location.isEmpty()) {
            log.info("Location not found with id: {}", id);
            throw new RuntimeException("Location not found with id: " + id);
        }

        locationRepository.softDeleteById(id);

        Optional<LocationAtm> locationAtm = locationAtmRepository.findByLocationId(id);

        if (locationAtm.isPresent()) {
            Integer atmId = locationAtm.get().getId();
            locationAtmRepository.softDeleteById(atmId);
            log.info("ATM record soft deleted for location id: {}", id);
        }

        log.info("Successfully soft deleted location with id: {}", id);
    }

    private void saveLocationAtm(Integer locationId, LocationDto locationDto) {

        log.info("Saving ATM details for Location ID: {}", locationId);

        LocationAtm locationAtm = new LocationAtm();

        locationAtm.setLocationId(locationId);
        locationAtm.setRegion(Integer.parseInt(locationDto.getRegion().getId()));
        locationAtm.setDeleted('0');

        if(locationDto.getLocked() == null) {
            locationAtm.setLocked('0');
        }

        locationAtm.setSubLocation(locationDto.getSublocation());
        if(locationDto.getParentLocationId() != null) {
            locationAtm.setParentLocationId(Integer.parseInt(locationDto.getParentLocationId().getId()));
        }

        locationAtmRepository.save(locationAtm);

        log.info("ATM details saved for Location ID: {}", locationId);
    }
}
