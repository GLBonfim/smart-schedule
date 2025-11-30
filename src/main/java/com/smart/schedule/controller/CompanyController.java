package com.smart.schedule.controller;

import com.smart.schedule.model.Company;
import com.smart.schedule.service.CompanyService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/companies")
public class CompanyController {

    private final CompanyService companyService;

    public CompanyController(CompanyService companyService) {
        this.companyService = companyService;
    }

    // Criar empresa
    @PostMapping
    public Company create(@RequestBody Company company) {
        return companyService.create(company);
    }

    // Listar todas as empresas
    @GetMapping
    public List<Company> list() {
        return companyService.listAll();
    }

    // Buscar empresa por ID
    @GetMapping("/{id}")
    public Company find(@PathVariable Long id) {
        return companyService.findById(id);
    }

    // Atualizar empresa
    @PutMapping("/{id}")
    public Company update(@PathVariable Long id, @RequestBody Company data) {
        return companyService.update(id, data);
    }

    // Deletar empresa
    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        companyService.delete(id);
    }
}
