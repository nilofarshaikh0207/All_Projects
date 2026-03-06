package com.bnt.iso.tango.repository;

import com.bnt.iso.tango.entity.DataElement;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface DataElementRepository extends JpaRepository<DataElement, Integer> {
    Optional<DataElement> findByCode(String code);
}
