package com.bnt.bcp.service.impl;

import com.bnt.bcp.dto.*;
import com.bnt.bcp.entity.*;
import com.bnt.bcp.mapper.*;
import com.bnt.bcp.repository.*;
import com.bnt.bcp.service.TerminalService;
import com.bnt.bcp.util.RippsUtility;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.sql.Timestamp;
import java.util.Date;
import java.util.LinkedList;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class TerminalServiceImpl implements TerminalService {

    private final TerminalRepository terminalRepository;
    private final DeviceRepository deviceRepository;
    private final TerminalModelRepository terminalModelRepository;
    private final TerminalTagRepository terminalTagRepository;
    private final MerchantInstitutionRepository merchantInstitutionRepository;
    private final TerminalAddressDetailRepository terminalAddressDetailRepository;
    private final TagRepository tagRepository;
    private final AcquirerMappingRepository acquirerMappingRepository;
    private final CountryRepository countryRepository;

    private final TerminalTagMapper terminalTagMapper;
    private final TerminalMapper terminalMapper;
    private final TerminalOptionMapper terminalOptionMapper;
    private final TerminalAddressDetailMapper terminalAddressDetailMapper;;
    private final DeviceMapper deviceMapper;

    @Value("${active.project}")
    private String project;


    @Override
    public Integer createTerminal(DeviceBaseDto deviceBaseDto) {
        log.debug("Creating terminal with data: {}", deviceBaseDto.getTerminalDto());

        if(RippsUtility.isAtm(project)) {
            Device device = saveDevice(deviceBaseDto.getDeviceDto());
            Terminal terminal = saveTerminal(deviceBaseDto.getTerminalDto(), device);
            saveTerminalTag(deviceBaseDto.getTerminalDto(), terminal.getId());
            saveAcquirerMapping(device, terminal);
            return terminal.getId();
        }
        else {
            Device device = saveDevice(deviceBaseDto.getDeviceDto());
            return device.getId();
        }
    }

    @Override
    public DeviceBaseDto getTerminalById(Integer id) {
        log.debug("Fetching terminal with ID: {}", id);

        if (RippsUtility.isAtm(project)) {
            Optional<Terminal> terminalOpt = terminalRepository.findById(id);

            if (terminalOpt.isEmpty()) {
                log.info("Terminal with ID {} not found", id);
                throw new RuntimeException("Terminal not found with ID: " + id);
            }

            TerminalDto terminalDto = terminalMapper.toDto(terminalOpt.get());
            TerminalAddressDetail terminalAddressDetail =
                    terminalAddressDetailRepository.findById(Long.valueOf(terminalDto.getAddressDetail().getId())).get();
            Country countryDetails = countryRepository.findById(terminalAddressDetail.getCountry()).get();

            GenericWrapper genericWrapper = new GenericWrapper();
            genericWrapper.setId(terminalAddressDetail.getCountry());
            genericWrapper.setCode(countryDetails.getCode());
            genericWrapper.setName(countryDetails.getCountryName());
            genericWrapper.setActive(countryDetails.getActive());

            List<TerminalTagDto> terminalTagDtos = terminalTagRepository
                    .findAllByTerminalId(id)
                    .stream()
                    .map(terminalTagMapper::toDto)
                    .toList();

            terminalDto.setTerminalTag(terminalTagDtos);
            terminalDto.getAddressDetail().setCountry(genericWrapper);
            DeviceDto deviceDto = deviceMapper.toDto(terminalOpt.get().getDevice());
            DeviceBaseDto deviceBaseDto = new DeviceBaseDto();
            deviceBaseDto.setTerminalDto(terminalDto);
            deviceBaseDto.setDeviceDto(deviceDto);
            return deviceBaseDto;
        }
        else {
            Optional<Device> deviceOpt = deviceRepository.findById(id);
            if (deviceOpt.isEmpty()) {
                log.info("Device with ID {} not found", id);
                throw new RuntimeException("Device not found with ID: " + id);
            }
            DeviceDto deviceDto = deviceMapper.toDto(deviceOpt.get());
            DeviceBaseDto deviceBaseDto = new DeviceBaseDto();
            deviceBaseDto.setDeviceDto(deviceDto);
            return deviceBaseDto;
        }
    }

    @Override
    public List<DeviceBaseDto> getAllTerminals() {
        log.debug("Fetching all terminals");
        if (RippsUtility.isAtm(project)) {
            List<Terminal> terminals = terminalRepository.findAll().stream()
                    .filter(terminal -> terminal.getDeleted() != '1')
                    .collect(Collectors.toList());

            return terminals.stream().map(terminal -> {
                Device device = terminal.getDevice();
                TerminalDto terminalDto = terminalMapper.toDto(terminal);
                DeviceDto deviceDto = deviceMapper.toDto(device);

                DeviceBaseDto deviceBaseDto = new DeviceBaseDto();
                deviceBaseDto.setTerminalDto(terminalDto);
                deviceBaseDto.setDeviceDto(deviceDto);
                return deviceBaseDto;
            }).collect(Collectors.toList());
        } else {
            List<Device> devices = deviceRepository.findAll().stream()
                    .filter(device -> device.getDeleted() != '1')
                    .collect(Collectors.toList());

            return devices.stream().map(device -> {
                DeviceDto deviceDto = deviceMapper.toDto(device);

                DeviceBaseDto deviceBaseDto = new DeviceBaseDto();
                deviceBaseDto.setDeviceDto(deviceDto);
                return deviceBaseDto;
            }).collect(Collectors.toList());
        }
    }
    
    @Override
    public Integer updateTerminal(DeviceBaseDto deviceBaseDto) {

        TerminalDto terminalDto = deviceBaseDto.getTerminalDto();
        DeviceDto deviceDto = deviceBaseDto.getDeviceDto();

        int id = terminalDto.getId();
        log.debug("Updating terminal with ID: {}", id);

        try {
            Optional<Terminal> terminalOpt = terminalRepository.findById(id);

            if (terminalOpt.isEmpty()) {
                log.warn("Terminal with ID {} not found for update", id);
                throw new RuntimeException("Terminal not found with ID: " + id);
            }

            Terminal existingTerminal = terminalOpt.get();
            Terminal updatedTerminal = terminalMapper.toEntity(terminalDto);

            existingTerminal.setTerminalId(updatedTerminal.getTerminalId());
            existingTerminal.setMacAddress(updatedTerminal.getMacAddress());
            existingTerminal.setEppSerialNumber(updatedTerminal.getEppSerialNumber());
            existingTerminal.setDescription(updatedTerminal.getDescription());
            existingTerminal.setRklFlag(updatedTerminal.getRklFlag());
            existingTerminal.setInheritAddress(updatedTerminal.getInheritAddress());
            existingTerminal.setBranchSortCode(updatedTerminal.getBranchSortCode());

            if(terminalDto.getInstitution() != null){
                MerchantInstitution institution = merchantInstitutionRepository.findById(terminalDto.getInstitution().getId()).get();
                existingTerminal.setInstitutionGroup(institution.getId());
            }

            TerminalModel terminalModel = terminalModelRepository.findById(terminalDto.getTerminalModel().getId()).get();
            existingTerminal.setTerminalModel(terminalModel);
            TerminalOption terminalOption = terminalOptionMapper.toEntity(terminalDto.getAtmOption());
            existingTerminal.setAtmOption(terminalOption);
            TerminalAddressDetailDto addressDetailDto = terminalDto.getAddressDetail();
            TerminalAddressDetail addressDetail = terminalAddressDetailMapper.toEntity(addressDetailDto);
            addressDetail.setCountry(addressDetailDto.getCountry().getId());
            terminalAddressDetailRepository.save(addressDetail);
            existingTerminal.setAddressDetail(addressDetail);

            Integer updateDevice = updateDevice(id, deviceDto);
            Terminal savedTerminal = terminalRepository.save(existingTerminal);
            log.debug("Terminal updated successfully with ID: {}", savedTerminal.getId());
            return savedTerminal.getId();
        } catch (Exception e) {
            log.error("Error updating terminal with ID {}: {}", id, e.getMessage(), e);
            throw new RuntimeException("Failed to update terminal: " + e.getMessage(), e);
        }
    }

    public Integer updateDevice(Integer id, DeviceDto deviceDto) {
        log.debug("Updating device with ID: {}", id);
        Device existingDevice;
        try {
            Optional<Device> device = deviceRepository.findById(id);

            if (device.isEmpty()) {
                log.warn("Device with ID {} not found for update", id);
                throw new RuntimeException("Device not found with ID: " + id);
            }

            existingDevice = device.get();
            Device updatedDevice = deviceMapper.toEntity(deviceDto);

            existingDevice.setLocation(updatedDevice.getLocation());
            existingDevice.setMerchant(updatedDevice.getMerchant());
            existingDevice.setCode(updatedDevice.getCode());
            existingDevice.setType(updatedDevice.getType());
            existingDevice.setActivateOn(updatedDevice.getActivateOn());
            existingDevice.setLocked(updatedDevice.getLocked());
            existingDevice.setDeleted(updatedDevice.getDeleted());
            existingDevice.setAdditionalAttribute(updatedDevice.getAdditionalAttribute());
            existingDevice.setReversalTimeout(updatedDevice.getReversalTimeout());
            existingDevice.setPedSerialNo(updatedDevice.getPedSerialNo());
            existingDevice.setPedId(updatedDevice.getPedId());
            existingDevice.setPosSafetyFlag(updatedDevice.getPosSafetyFlag());
            existingDevice.setName(updatedDevice.getName());

            if (deviceDto.getDeviceModelId() != null) {
                existingDevice.setDeviceModelId(updatedDevice.getDeviceModelId());
            }
            Device savedDevice = deviceRepository.save(existingDevice);
            log.debug("Terminal updated successfully with ID: {}", savedDevice.getId());
            return savedDevice.getId();
        } catch (Exception e) {
            log.error("Error updating device with ID {}: {}", id, e.getMessage(), e);
            throw new RuntimeException("Failed to update device: " + e.getMessage(), e);
        }
    }


    @Override
    public Integer updateTerminalToggle(Integer id, TerminalToggleDto terminalToggleDto) {

        Device device = deviceRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Device not found with id: " + id));

        String toggleName = terminalToggleDto.getToggleName();
        String toggleValue = terminalToggleDto.getToggleValue();

        if (toggleName == null || toggleValue == null) {
            throw new IllegalArgumentException("Toggle name or value cannot be null");
        }
        switch (toggleName) {
            case "locked":
                device.setLocked(toggleValue.charAt(0));
                break;
            case "posSafetyFlag":
                device.setPosSafetyFlag(toggleValue.charAt(0));
                break;
            default:
                throw new IllegalArgumentException("Invalid toggle name: " + toggleName);
        }
        deviceRepository.save(device);
        return device.getId();
    }


    @Override
    public void deleteTerminal(Integer id) {
        log.debug("Deleting terminal with ID: {}", id);

        if (RippsUtility.isAtm(project)) {
            Optional<Terminal> terminalOpt = terminalRepository.findById(id);

            if (terminalOpt.isEmpty()) {
                log.warn("Terminal with ID {} not found for deletion", id);
                throw new RuntimeException("Terminal not found with ID: " + id);
            }

            Terminal terminal = terminalOpt.get();
            terminal.setDeleted('1');
            terminalRepository.save(terminal);
            log.debug("Terminal marked as deleted with ID: {}", id);
        } else {
            Optional<Device> deviceOpt = deviceRepository.findById(id);

            if (deviceOpt.isEmpty()) {
                log.warn("Device with ID {} not found for deletion", id);
                throw new RuntimeException("Device not found with ID: " + id);
            }

            Device device = deviceOpt.get();
            device.setDeleted('1');
            deviceRepository.save(device);
            log.debug("Device marked as deleted with ID: {}", id);
        }
    }

    private void saveTerminalTag(TerminalDto terminalDto, Integer terminalId) {
        if (terminalDto.getTerminalTag() != null && !terminalDto.getTerminalTag().isEmpty()) {
            for (var tagDto : terminalDto.getTerminalTag()) {
                TerminalTag terminalTag = terminalTagMapper.toEntity(tagDto);
                terminalTag.setTerminalId(terminalId);

                Tag tag = new Tag();
                tag.setTagName(tagDto.getTagName());
                tag.setDeleted(0);
                Tag savedTag = tagRepository.save(tag);
                terminalTag.setTagId(savedTag.getId());

                terminalTagRepository.save(terminalTag);
                log.debug("TerminalTag saved with ID: {}", terminalTag.getId());
            }
        }
    }

    private Device saveDevice(DeviceDto deviceDto) {
        Device device = deviceMapper.toEntity(deviceDto);
        device.setLocked('0');
        device.setDeleted('0');
        Device savedDevice = deviceRepository.save(device);
        log.debug("Device created successfully with ID: {}", savedDevice.getId());
        return savedDevice;
    }

    private Terminal saveTerminal(TerminalDto terminalDto, Device device) {
        log.info("Printing TerminalDto : {}", terminalDto);

        Terminal terminal = terminalMapper.toEntity(terminalDto);

        MerchantInstitution institution = merchantInstitutionRepository.findById(terminalDto.getInstitution().getId()).get();
        terminal.setInstitutionGroup(institution.getId());

        TerminalModel terminalModel = terminalModelRepository.findById(terminalDto.getTerminalModel().getId()).get();
        terminal.setTerminalModel(terminalModel);

        TerminalOption terminalOption = terminalOptionMapper.toEntity(terminalDto.getAtmOption());
        terminal.setAtmOption(terminalOption);

        TerminalAddressDetailDto addressDetailDto = terminalDto.getAddressDetail();
        log.info("Printing TerminalAddressDetailDto : {}", addressDetailDto);
        TerminalAddressDetail addressDetail = terminalAddressDetailMapper.toEntity(addressDetailDto);

        if(addressDetailDto != null) {
            addressDetail.setCountry(addressDetailDto.getCountry().getId());
        }
        terminalAddressDetailRepository.save(addressDetail);

        terminal.setAddressDetail(addressDetail);
        terminal.setDevice(device);
        terminal.setDeleted('0');
        Terminal savedTerminal = terminalRepository.save(terminal);
        log.debug("Terminal created successfully with ID: {}", savedTerminal.getTerminalId());
        return savedTerminal;
    }

    private void saveAcquirerMapping(Device device, Terminal terminal) {
        AcquirerMapping acquirerMapping = new AcquirerMapping();
        acquirerMapping.setMerchant(device.getMerchant());
        acquirerMapping.setLocation(device.getLocation());
        acquirerMapping.setDevice(device.getId());

        MerchantInstitution merchantInstitution = merchantInstitutionRepository.findById(terminal.getInstitutionGroup()).get();
        AcquirerIdConfig acquirerIdConfig = merchantInstitution.getAcquirer();
        acquirerMapping.setAcquirerIdConfig(acquirerIdConfig.getId());

        acquirerMapping.setPaymentMethod(null);
        acquirerMapping.setActive('1');
        acquirerMapping.setDeleted('0');
        acquirerMapping.setCreatedBy(device.getCreatedBy());
        acquirerMapping.setCreatedOn(new Timestamp(new Date().getTime()));
        acquirerMapping.setUpdatedOn(new Timestamp(new Date().getTime()));
        acquirerMappingRepository.save(acquirerMapping);
    }
}