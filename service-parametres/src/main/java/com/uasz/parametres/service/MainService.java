package com.uasz.parametres.service;

import com.uasz.parametres.model.Formation;
import com.uasz.parametres.model.Classe;
import com.uasz.parametres.model.Ue;
import com.uasz.parametres.model.Ec;
import com.uasz.parametres.model.Cycle;
import com.uasz.parametres.model.Niveau;
import com.uasz.parametres.model.Semestre;
import com.uasz.parametres.model.Filiere;
import com.uasz.parametres.model.Groupe;
import com.uasz.parametres.repository.FormationRepository;
import com.uasz.parametres.repository.ClasseRepository;
import com.uasz.parametres.repository.UeRepository;
import com.uasz.parametres.repository.EcRepository;
import com.uasz.parametres.repository.CycleRepository;
import com.uasz.parametres.repository.NiveauRepository;
import com.uasz.parametres.repository.SemestreRepository;
import com.uasz.parametres.repository.FiliereRepository;
import com.uasz.parametres.repository.GroupeRepository;
import org.springframework.stereotype.Service;
import lombok.RequiredArgsConstructor;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class MainService {
    
    private final FormationRepository formationRepository;
    private final ClasseRepository classeRepository;
    private final UeRepository ueRepository;
    private final EcRepository ecRepository;
    private final CycleRepository cycleRepository;
    private final NiveauRepository niveauRepository;
    private final SemestreRepository semestreRepository;
    private final FiliereRepository filiereRepository;
    private final GroupeRepository groupeRepository;
    
    // CRUD methods for all entities will be added here
}
