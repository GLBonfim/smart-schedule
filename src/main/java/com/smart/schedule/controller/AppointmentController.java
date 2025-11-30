package com.smart.schedule.controller;

import com.smart.schedule.model.Appointment;
import com.smart.schedule.model.ServiceEntity;
import com.smart.schedule.payload.ApiResponse;
import com.smart.schedule.payload.AppointmentRequest;
import com.smart.schedule.repository.ServiceRepository;
import com.smart.schedule.service.AppointmentService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.time.format.DateTimeParseException;
import java.util.List;
import java.util.regex.Pattern;

@RestController
@RequestMapping("/appointments")
public class AppointmentController {

    private final AppointmentService appointmentService;
    private final ServiceRepository serviceRepo;

    public AppointmentController(AppointmentService appointmentService, ServiceRepository serviceRepo) {
        this.appointmentService = appointmentService;
        this.serviceRepo = serviceRepo;
    }

    @PostMapping("/{serviceId}")
    public ResponseEntity<ApiResponse<Appointment>> create(
            @PathVariable Long serviceId,
            @RequestBody AppointmentRequest req
    ) {
        ServiceEntity service = serviceRepo.findById(serviceId).orElseThrow(() -> new RuntimeException("Serviço não encontrado"));

        // manual validation
        if(req == null) {
            return ResponseEntity.badRequest().body(new ApiResponse<>(false, "Requisição vazia", null));
        }
        // dateTime pattern: yyyy-MM-ddTHH:mm or yyyy-MM-ddTHH:mm:ss
        Pattern dtPattern = Pattern.compile("^\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}(:\\d{2})?$");
        if(req.getDateTime() == null || !dtPattern.matcher(req.getDateTime()).matches()){
            return ResponseEntity.badRequest().body(new ApiResponse<>(false, "dateTime inválido. Use formato ISO local: yyyy-MM-ddTHH:mm ou yyyy-MM-ddTHH:mm:ss", null));
        }
        if(req.getCustomerName() == null || req.getCustomerName().trim().isEmpty() || req.getCustomerName().length() > 100){
            return ResponseEntity.badRequest().body(new ApiResponse<>(false, "customerName inválido", null));
        }
        Pattern phonePat = Pattern.compile("^[+\\d()\\s-]{6,20}$");
        if(req.getCustomerPhone() == null || !phonePat.matcher(req.getCustomerPhone()).matches()){
            return ResponseEntity.badRequest().body(new ApiResponse<>(false, "customerPhone inválido", null));
        }

        LocalDateTime dt;
        try{
            dt = LocalDateTime.parse(req.getDateTime());
        }catch(DateTimeParseException ex){
            // tentativa de fallback para formatos sem segundos (ex: 2025-12-01T10:00)
            try{
                dt = LocalDateTime.parse(req.getDateTime() + ":00");
            }catch(DateTimeParseException ex2){
                return ResponseEntity.badRequest().body(new ApiResponse<>(false, "Formato de data inválido. Use ISO local, ex: 2025-12-01T10:00:00", null));
            }
        }

        Appointment a = new Appointment(
                dt,
                service,
                req.getCustomerName(),
                req.getCustomerPhone()
        );

        Appointment saved = appointmentService.create(a);

        ApiResponse<Appointment> resp = new ApiResponse<>(true, "Agendamento criado", saved);
        return ResponseEntity.status(201).body(resp);
    }

    @GetMapping("/service/{serviceId}")
    public ResponseEntity<ApiResponse<List<Appointment>>> listByService(@PathVariable Long serviceId) {
        List<Appointment> list = appointmentService.listByServiceId(serviceId);
        ApiResponse<List<Appointment>> resp = new ApiResponse<>(true, "Lista de agendamentos", list);
        return ResponseEntity.ok(resp);
    }

    @GetMapping("/company/{companyId}")
    public ResponseEntity<ApiResponse<List<Appointment>>> listByCompany(@PathVariable Long companyId) {
        List<Appointment> list = appointmentService.listByCompany(companyId);
        ApiResponse<List<Appointment>> resp = new ApiResponse<>(true, "Lista de agendamentos da empresa", list);
        return ResponseEntity.ok(resp);
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Appointment>> getById(@PathVariable Long id) {
        Appointment a = appointmentService.findById(id);
        ApiResponse<Appointment> resp = new ApiResponse<>(true, "Detalhe do agendamento", a);
        return ResponseEntity.ok(resp);
    }

    @PutMapping("/cancel/{id}")
    public ResponseEntity<ApiResponse<Appointment>> cancel(@PathVariable Long id) {
        Appointment a = appointmentService.findById(id);
        a.setStatus(Appointment.Status.CANCELLED);
        Appointment saved = appointmentService.save(a);
        ApiResponse<Appointment> resp = new ApiResponse<>(true, "Agendamento cancelado", saved);
        return ResponseEntity.ok(resp);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Object>> delete(@PathVariable Long id) {
        appointmentService.delete(id);
        ApiResponse<Object> resp = new ApiResponse<>(true, "Agendamento deletado", null);
        return ResponseEntity.ok(resp);
    }
}
