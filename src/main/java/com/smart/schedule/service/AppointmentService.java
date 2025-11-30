package com.smart.schedule.service;

import com.smart.schedule.exception.ConflictException;
import com.smart.schedule.model.Appointment;
import com.smart.schedule.repository.AppointmentRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class AppointmentService {

    private final AppointmentRepository appointmentRepo;

    public AppointmentService(AppointmentRepository appointmentRepo) {
        this.appointmentRepo = appointmentRepo;
    }

    public Appointment create(Appointment a) {

        // Evita horarios duplicados/sobrepostos para o mesmo serviço
        Long serviceId = a.getService().getId();
        LocalDateTime newStart = a.getDateTime();
        int duration = a.getService().getDurationMinutes();
        LocalDateTime newEnd = newStart.plusMinutes(duration);

        List<Appointment> existing = appointmentRepo.findByServiceId(serviceId);

        for (Appointment e : existing) {
            // If updating existing appointment (same id), ignore itself
            if (a.getId() != null && a.getId().equals(e.getId())) continue;

            LocalDateTime exStart = e.getDateTime();
            int exDuration = e.getService() != null ? e.getService().getDurationMinutes() : 0;
            LocalDateTime exEnd = exStart.plusMinutes(exDuration);

            // overlap check: startA < endB && endA > startB
            if (newStart.isBefore(exEnd) && newEnd.isAfter(exStart)) {
                throw new ConflictException("Esse horário já está ocupado.");
            }
        }

        return appointmentRepo.save(a);
    }

    // Salva/atualiza sem checar conflitos (para mudanças de status)
    public Appointment save(Appointment a) {
        return appointmentRepo.save(a);
    }

    public List<Appointment> listByCompany(Long companyId) {
        return appointmentRepo.findByServiceCompanyId(companyId);
    }

    public List<Appointment> listByServiceId(Long serviceId) {
        return appointmentRepo.findByServiceId(serviceId);
    }

    public Appointment findById(Long id) {
        return appointmentRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("Agendamento não encontrado"));
    }

    public void delete(Long id) {
        appointmentRepo.deleteById(id);
    }
}
