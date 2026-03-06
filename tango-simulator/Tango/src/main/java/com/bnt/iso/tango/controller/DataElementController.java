package com.bnt.iso.tango.controller;

import com.bnt.iso.tango.entity.DataElement;
import com.bnt.iso.tango.services.DataElementService;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/isoTango/de")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class DataElementController {

    private final DataElementService service;

    @GetMapping
    public List<DataElement> list() {
        return service.findAll();
    }

    @GetMapping("/{number}")
    public DataElement get(@PathVariable int number) {
        return service.get(number);
    }

    @PutMapping("/{number}")
    public DataElement update(@PathVariable int number, @RequestBody UpdateRequest req) {
        return service.upsert(number, req.getDescription());
    }

    @PostMapping("/seed")
    public String seed() {
        service.seedFromConstants();
        return "seeded";
    }

    @Data
    public static class UpdateRequest {
        private String description;
    }
}
