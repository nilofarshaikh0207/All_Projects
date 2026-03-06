package com.bnt.iso.tango.services;

import com.bnt.iso.tango.entity.DataElement;
import com.bnt.iso.tango.repository.DataElementRepository;
import com.bnt.iso.tango.util.SharedConstants;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class DataElementServiceImpl implements DataElementService {

    private final DataElementRepository repository;

    @Override
    public List<DataElement> findAll() {
        return repository.findAll().stream()
                .sorted((a,b) -> Integer.compare(a.getNumber(), b.getNumber()))
                .toList();
    }

    @Override
    public DataElement get(int number) {
        return repository.findById(number)
                .orElseThrow(() -> new IllegalArgumentException("DE not found: " + number));
    }

    @Override
    public DataElement upsert(int number, String description) {
        String code = "DE" + number;
        DataElement de = repository.findById(number)
                .orElse(new DataElement(number, code, description));
        de.setCode(code);
        de.setDescription(description);
        return repository.save(de);
    }

    @Override
    public void seedFromConstants() {
        List<DataElement> batch = new ArrayList<>();
        for (int i = 1; i <= 128; i++) {
            String code = "DE" + i;
            String desc = SharedConstants.FIELD_DESCRIPTIONS.getOrDefault(code, "");
            if (desc == null) desc = "";
            DataElement de = new DataElement(i, code, desc);
            batch.add(de);
        }
        repository.saveAll(batch);
        log.info("Seeded {} Data Elements from SharedConstants", batch.size());
    }
}
