package com.uasz.planification.service;

import com.uasz.planification.model.Seance;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.PrintWriter;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
public class ExportService {

    private static final DateTimeFormatter ICS_DATE_FORMATTER = DateTimeFormatter.ofPattern("yyyyMMdd'T'HHmmss");

    public byte[] genererExport(List<Seance> seances, String format) {
        switch (format.toLowerCase()) {
            case "csv":
                return genererCsv(seances);
            case "pdf":
                return genererPdfMaquette(seances);
            case "ics":
                return genererIcsMaquette(seances);
            default:
                return new byte[0];
        }
    }

    private byte[] genererCsv(List<Seance> seances) {
        try (ByteArrayOutputStream baos = new ByteArrayOutputStream();
                PrintWriter writer = new PrintWriter(baos)) {

            writer.println("ID;Date;Heure Début;Durée (min);Matière (EC ID);Salle (ID);Enseignant (ID)");

            for (Seance s : seances) {
                // Microservices: On utilise les IDs car les objets ne sont pas chargés
                Long salleNom = (s.getSalleId() != null) ? s.getSalleId() : -1L;
                Long enseignantNom = (s.getEnseignantId() != null) ? s.getEnseignantId() : -1L;
                Long matiereLibelle = -1L; // Info non dispo sans appel API (via Repartition)

                Long duree = s.getDureeEffective() != null ? s.getDureeEffective() : 0L;

                writer.printf("%d;%s;%s;%d;%s;%s;%s\n",
                        s.getId(),
                        s.getDate().toString(),
                        s.getHeureDebut().toString(),
                        duree,
                        "EC_REF_" + s.getRepartitionId(), // Placeholder
                        "SALLE_" + salleNom,
                        "PROF_" + enseignantNom);
            }
            writer.flush();
            return baos.toByteArray();
        } catch (IOException e) {
            return new byte[0];
        }
    }

    private byte[] genererPdfMaquette(List<Seance> seances) {
        String content = "Maquette PDF: Planning pour " + seances.size() + " séances.";
        return content.getBytes();
    }

    private byte[] genererIcsMaquette(List<Seance> seances) {
        StringBuilder content = new StringBuilder("BEGIN:VCALENDAR\nVERSION:2.0\nPRODID:-//UASZ//PLANNING//FR\n");

        for (Seance s : seances) {
            String dtStart = s.getDate().atTime(s.getHeureDebut()).format(ICS_DATE_FORMATTER);
            Long duree = s.getDureeEffective() != null ? s.getDureeEffective() : 0L;
            String dtEnd = s.getDate().atTime(s.getHeureDebut())
                    .plus(duree, ChronoUnit.MINUTES)
                    .format(ICS_DATE_FORMATTER);

            String salleInfo = (s.getSalleId() != null) ? "Salle " + s.getSalleId() : "Salle Inconnue";

            content.append("BEGIN:VEVENT\n")
                    .append("UID:seance-").append(s.getId()).append("\n")
                    .append("DTSTAMP:").append(java.time.ZonedDateTime.now().format(ICS_DATE_FORMATTER)).append("\n")
                    .append("DTSTART:").append(dtStart).append("\n")
                    .append("DTEND:").append(dtEnd).append("\n")
                    .append("SUMMARY:").append("Seance " + s.getTypeSeance()).append("\n")
                    .append("LOCATION:").append(salleInfo).append("\n")
                    .append("END:VEVENT\n");
        }
        content.append("END:VCALENDAR\n");
        return content.toString().getBytes();
    }
}
