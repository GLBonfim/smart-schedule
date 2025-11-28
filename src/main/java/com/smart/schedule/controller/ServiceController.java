package com.smart.schedule.controller;

import com.smart.schedule.model.ServiceEntity;
import com.smart.schedule.model.Company;
import com.smart.schedule.repository.CompanyRepository;
import com.smart.schedule.repository.ServiceRepository;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/services")
public class ServiceController {

    private final ServiceRepository serviceRepo;
    private final CompanyRepository companyRepo;

    public ServiceController(ServiceRepository serviceRepo, CompanyRepository companyRepo) {
        this.serviceRepo = serviceRepo;
        this.companyRepo = companyRepo;
    }

    @PostMapping("/{companyId}")
    public ServiceEntity create(@PathVariable Long companyId, @RequestBody ServiceEntity service) {
        Company company = companyRepo.findById(companyId).orElse(null);
        service.setCompany(company);
        return serviceRepo.save(service);
    }

    @GetMapping("/company/{companyId}")
    public List<ServiceEntity> listByCompany(@PathVariable Long companyId) {
        return serviceRepo.findByCompanyId(companyId);
    }

    @PutMapping("/{id}")
    public ServiceEntity update(@PathVariable Long id, @RequestBody ServiceEntity data) {
        return serviceRepo.findById(id).map(s -> {
            s.setName(data.getName());
            s.setDurationMinutes(data.getDurationMinutes());
            return serviceRepo.save(s);
        }).orElse(null);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        serviceRepo.deleteById(id);
    }
}
