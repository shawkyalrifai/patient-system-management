package com.patient.management.service.service;

import com.patient.management.service.dto.PatientDto;
import lombok.AllArgsConstructor;
import org.springframework.stereotype.Service;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.PrintWriter;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.stream.Collectors;
import java.util.stream.Stream;

@Service
@AllArgsConstructor
public class PatientReportService {

    private final PatientService patientService;


    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd");
    private static final String CSV_SEPARATOR = ",";


    public ByteArrayInputStream exportToCsv(String search) {

        List<PatientDto> patients = patientService.getAllPatientsForExport(search);

        final String[] CSV_HEADERS = {"ID", "FirstName", "LastName", "DateOfBirth", "Email"};

        try (ByteArrayOutputStream out = new ByteArrayOutputStream();
             PrintWriter writer = new PrintWriter(out)) {
            java.util.function.Function<String, String> quote = (s) -> "\"" + s + "\"";

            writer.println(Stream.of(CSV_HEADERS).map(quote).collect(Collectors.joining(CSV_SEPARATOR)));

            for (PatientDto patient : patients) {

                String formattedDob = patient.getDateOfBirth() != null
                        ? patient.getDateOfBirth().format(DATE_FORMATTER)
                        : "";

                List<String> data = Stream.of(
                                String.valueOf(patient.getId()),
                                patient.getFirstName(),
                                patient.getLastName(),
                                formattedDob, // Uses the formatted date
                                patient.getEmail()
                        )
                        .map(s -> s != null ? quote.apply(s) : "\"\"")
                        .collect(Collectors.toList());

                writer.println(String.join(CSV_SEPARATOR, data));
            }

            writer.flush();
            return new ByteArrayInputStream(out.toByteArray());

        } catch (Exception e) {
            throw new RuntimeException("Failed to generate CSV file: " + e.getMessage());
        }
    }
}
