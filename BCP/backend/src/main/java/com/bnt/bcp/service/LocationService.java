package com.bnt.bcp.service;

import com.bnt.bcp.dto.LocationDto;

import java.util.List;

public interface LocationService {
    
    Integer createLocation(LocationDto locationDto);
    
    LocationDto getLocationById(Integer id);
    
    List<LocationDto> getAllLocations();
    
    Integer updateLocation(Integer id, LocationDto locationDto);
    
    void deleteLocation(Integer id);

}