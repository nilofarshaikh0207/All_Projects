package com.bnt.bcp.service.impl;



import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.bnt.bcp.dto.TerminalModelDto;
import com.bnt.bcp.dto.TerminalSitingDto;
import com.bnt.bcp.dto.TerminalTypeDto;
import com.bnt.bcp.dto.TerminalVendorDto;
import com.bnt.bcp.entity.TerminalModel;
import com.bnt.bcp.entity.TerminalSiting;
import com.bnt.bcp.entity.TerminalTypeEntity;
import com.bnt.bcp.entity.TerminalVendor;
import com.bnt.bcp.mapper.TerminalModelMapper;
import com.bnt.bcp.mapper.TerminalSitingMapper;
import com.bnt.bcp.mapper.TerminalTypeMapper;
import com.bnt.bcp.mapper.TerminalVendorMapper;
import com.bnt.bcp.repository.TerminalModelRepository;
import com.bnt.bcp.repository.TerminalSitingRepository;
import com.bnt.bcp.repository.TerminalTypeRepository;
import com.bnt.bcp.repository.TerminalVendorRepository;
import com.bnt.bcp.service.TerminalModelService;

import jakarta.transaction.Transactional;


@Service
public class TerminalModelServiceImpl implements TerminalModelService {

    @Autowired
    private TerminalModelRepository terminalModelRepository;
    
    @Autowired
    private TerminalTypeRepository terminalTypeRepository;
    
    @Autowired
    private TerminalVendorRepository terminalVendorRepository;
    
    @Autowired
    private TerminalSitingRepository terminalSitingRepository;

    @Autowired
    private TerminalModelMapper terminalModelMapper;

    @Autowired
    private TerminalTypeMapper terminalTypeMapper;

    @Autowired
    private TerminalVendorMapper terminalVendorMapper;

    @Autowired
    private TerminalSitingMapper terminalSitingMapper;

    @Override
    @Transactional
    public TerminalModelDto createTerminalModel(TerminalModelDto terminalModelDto) {

        TerminalTypeEntity type = findOrCreateTerminalType(terminalModelDto.getType());
        TerminalVendor vendor = findOrCreateTerminalVendor(terminalModelDto.getVendor());
        TerminalSiting siting = findOrCreateTerminalSiting(terminalModelDto.getSiting());
        TerminalModel entity = terminalModelMapper.toEntity(terminalModelDto);
        entity.setType(type);
        entity.setVendor(vendor);
        entity.setSiting(siting);
        entity.setDeleted(0);
        entity.setStatus(1);
        
        TerminalModel savedEntity = terminalModelRepository.save(entity);
        return terminalModelMapper.toDto(savedEntity);
    }
    
    private TerminalTypeEntity findOrCreateTerminalType(TerminalTypeDto typeDto) {
        if (typeDto == null) {
            return null;
        }
        
        Optional<TerminalTypeEntity> existingType = terminalTypeRepository.findByType(typeDto.getType());
        
        if (existingType.isPresent()) {
            return existingType.get();
        } else {
    
            TerminalTypeEntity newType = new TerminalTypeEntity();
            newType.setType(typeDto.getType());
            newType.setStatus(typeDto.getStatus());
            return terminalTypeRepository.save(newType);
        }
    }
    
    private TerminalVendor findOrCreateTerminalVendor(TerminalVendorDto vendorDto) {
        if (vendorDto == null) {
            return null;
        }
        
        Optional<TerminalVendor> existingVendor = terminalVendorRepository.findByName(vendorDto.getName());
        
        if (existingVendor.isPresent()) {
            return existingVendor.get();
        } else {
            TerminalVendor newVendor = new TerminalVendor();
            newVendor.setName(vendorDto.getName());
            newVendor.setStatus(vendorDto.getStatus());
            return terminalVendorRepository.save(newVendor);
        }
    }
    
    private TerminalSiting findOrCreateTerminalSiting(TerminalSitingDto sitingDto) {
        if (sitingDto == null) {
            System.out.println("TerminalSitingDto is null, returning null");
            return null;
        }

        System.out.println("Finding or creating TerminalSiting for: " + sitingDto.getName());
        
        Optional<TerminalSiting> existingSiting = terminalSitingRepository.findByName(sitingDto.getName());

        System.out.println("Existing siting found: " + existingSiting.isPresent());
        
        if (existingSiting.isPresent()) {
            return existingSiting.get();
        } else {
    
            TerminalSiting newSiting = new TerminalSiting();
            newSiting.setName(sitingDto.getName());
            newSiting.setStatus(sitingDto.getStatus());
            return terminalSitingRepository.save(newSiting);
        }
    }
    @Override
    public TerminalModelDto getTerminalModelById(Integer id) {
        TerminalModel entity = terminalModelRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("TerminalModel not found with id: " + id));
        return terminalModelMapper.toDto(entity);
    }

    @Override
    public List<TerminalModelDto> getAllTerminalModels() {
        List<TerminalModel> entities = terminalModelRepository.findAll();
        return entities.stream()
                .map(terminalModelMapper::toDto)
                .collect(Collectors.toList());
    }

    @Override
    public TerminalModelDto updateTerminalModel(Integer id, TerminalModelDto terminalModelDto) {
        TerminalModel entity = terminalModelRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("TerminalModel not found with id: " + id));
        entity.setType(findOrCreateTerminalType(terminalModelDto.getType()));
        entity.setVendor(findOrCreateTerminalVendor(terminalModelDto.getVendor()));
        entity.setSiting(findOrCreateTerminalSiting(terminalModelDto.getSiting()));
        entity.setModelname(terminalModelDto.getModelname());
        entity.setStatus(terminalModelDto.getStatus());
        entity.setDeleted(terminalModelDto.getDeleted());
        TerminalModel updatedEntity = terminalModelRepository.save(entity);
        return terminalModelMapper.toDto(updatedEntity);
    }

    @Override
    public void deleteTerminalModel(Integer id) {
        TerminalModel entity = terminalModelRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("TerminalModel not found with id: " + id));
        entity.setDeleted(1);
        terminalModelRepository.save(entity);
    }
}