package com.uasz.planification.service;

import com.uasz.planification.model.Deroulement;
import com.uasz.planification.repository.DeroulementRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
@RequiredArgsConstructor
public class DeroulementService {

    private final DeroulementRepository deroulementRepository;

    public Deroulement saveDeroulement(Deroulement deroulement) {
        if (deroulement == null)
            throw new IllegalArgumentException("Deroulement cannot be null");
        return deroulementRepository.save(deroulement);
    }

    public List<Deroulement> getAllDeroulements() {
        return deroulementRepository.findAll();
    }

    public Deroulement getDeroulementById(long id) {
        return deroulementRepository.findById(id).orElse(null);
    }
}
