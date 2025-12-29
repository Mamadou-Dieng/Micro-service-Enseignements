package com.uasz.gestionpedagogique.service;

import com.uasz.gestionpedagogique.model.Maquette;
import com.uasz.gestionpedagogique.model.ChoixUe;
import com.uasz.gestionpedagogique.model.Voeu;
import com.uasz.gestionpedagogique.model.Repartition;
import com.uasz.gestionpedagogique.repository.MaquetteRepository;
import com.uasz.gestionpedagogique.repository.ChoixUeRepository;
import com.uasz.gestionpedagogique.repository.VoeuRepository;
import com.uasz.gestionpedagogique.repository.RepartitionRepository;
import org.springframework.stereotype.Service;
import lombok.RequiredArgsConstructor;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class MainService {
    
    private final MaquetteRepository maquetteRepository;
    private final ChoixUeRepository choixueRepository;
    private final VoeuRepository voeuRepository;
    private final RepartitionRepository repartitionRepository;
    
    // CRUD methods for all entities will be added here
}
