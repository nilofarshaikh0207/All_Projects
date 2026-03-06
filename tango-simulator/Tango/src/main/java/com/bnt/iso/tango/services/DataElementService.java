package com.bnt.iso.tango.services;

import com.bnt.iso.tango.entity.DataElement;

import java.util.List;

public interface DataElementService {
    List<DataElement> findAll();
    DataElement get(int number);
    DataElement upsert(int number, String description);
    void seedFromConstants();
}
