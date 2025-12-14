package com.patient.management.service.mapper;

import com.patient.management.service.dto.AppointmentDto;
import com.patient.management.service.entity.Appointment;
import com.patient.management.service.entity.Patient;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.Named;
import org.mapstruct.ReportingPolicy;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface AppointmentMapper {

    @Named("patientToPatientId")
    default Long patientToPatientId(Patient patient) {
        return patient != null ? patient.getId() : null;
    }

    @Mapping(source = "patient", target = "patientId", qualifiedByName = "patientToPatientId")
    AppointmentDto toDto(Appointment entity);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "patient", ignore = true)
    Appointment toEntity(AppointmentDto dto);
}
