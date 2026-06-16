package com.operis.operis_core.application.sector;

import com.operis.operis_core.domain.sector.Sector;
import com.operis.operis_core.domain.sector.SectorRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class SectorService {
    private final SectorRepository sectorRepository;

    public Sector create(String sectorName, String description, UUID createdBy) {
        if(sectorRepository.existsBySectorName(sectorName)){
            throw new IllegalArgumentException("Já existe um setor com esse nome" + sectorName);
        }

        Sector sector = new Sector(sectorName, description, createdBy);
        Sector save =  sectorRepository.save(sector);
        log.info("Sector Salvo com sucesso: {}", save);
        return save;
    }

    public Sector update(UUID id, String sectorName,  String description) {
        Sector sector = findById(id);
        sector.update(sectorName, description);
        log.info("Sector Atualizado com sucesso: {}", sector);
        return sectorRepository.save(sector);
    }

    public Sector deactivate(UUID id) {
        Sector sector = findById(id);
        sector.deactivate();
        log.info("Sector desativado com sucesso: {}", sector);
        return sectorRepository.save(sector);
    }

    public Sector reactivate(UUID id) {
        Sector sector = findById(id);
        sector.reactivate();
        log.info("Sector reativado com sucesso: {}", sector);
        return sectorRepository.save(sector);
    }

    public List<Sector> findAll() {
        return sectorRepository.findAllActiveSectors();
    }

    public Sector findById(UUID id) {
        return sectorRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Sector not found: " + id));
    }
}
