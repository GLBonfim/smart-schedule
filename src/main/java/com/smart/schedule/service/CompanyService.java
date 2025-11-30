package com.smart.schedule.service;

import com.smart.schedule.model.Company;
import com.smart.schedule.repository.CompanyRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CompanyService {

    private final CompanyRepository companyRepo;

    public CompanyService(CompanyRepository companyRepo) {
        this.companyRepo = companyRepo;
    }

    public Company create(Company company) {
        return companyRepo.save(company);
    }

    public List<Company> listAll() {
        return companyRepo.findAll();
    }

    public Company findById(Long id) {
        return companyRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("Empresa não encontrada"));
    }

    public Company update(Long id, Company data) {
        Company c = findById(id);

        c.setName(data.getName());
        c.setEmail(data.getEmail());
        c.setWorkingHours(data.getWorkingHours());

        return companyRepo.save(c);
    }

    public void delete(Long id) {
        companyRepo.deleteById(id);
    }
}
