package com.patient.management.service.mapper;

import com.patient.management.service.dto.PatientDto;
import com.patient.management.service.entity.Patient;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.ReportingPolicy;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface PatientMapper {


    @Mapping(target = "id", ignore = true)
    Patient toEntity(PatientDto dto);
    
    PatientDto toDto(Patient entity);
}
