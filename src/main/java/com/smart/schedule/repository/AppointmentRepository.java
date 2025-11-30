package com.smart.schedule.repository;

import com.smart.schedule.model.Appointment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.List;

public interface AppointmentRepository extends JpaRepository<Appointment, Long> {

    List<Appointment> findByServiceIdAndDateTimeBetween(
            Long serviceId,
            LocalDateTime start,
            LocalDateTime end
    );


    List<Appointment> findByServiceId(Long serviceId);
    List<Appointment> findByServiceIdAndDateTime(Long serviceId, LocalDateTime dateTime);

    //Métod derivado para buscar appointments pela company do service
    List<Appointment> findByServiceCompanyId(Long companyId);
}
