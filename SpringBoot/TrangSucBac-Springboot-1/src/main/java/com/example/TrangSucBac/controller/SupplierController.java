package com.example.TrangSucBac.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.example.TrangSucBac.request.SupplierRequest;
import com.example.TrangSucBac.response.ApiResponse;
import com.example.TrangSucBac.response.SupplierResponse;
import com.example.TrangSucBac.service.SupplierService;

import java.util.List;

@RestController
@RequestMapping("/api/suppliers")
public class SupplierController {

    private final SupplierService supplierService;

    public SupplierController(SupplierService supplierService) {
        this.supplierService = supplierService;
    }

    // GET /api/suppliers
    @GetMapping
    public ResponseEntity<ApiResponse<List<SupplierResponse>>> getAll() {
        return ResponseEntity.ok(ApiResponse.success(supplierService.getAll()));
    }

    // POST /api/suppliers
    @PostMapping
    public ResponseEntity<ApiResponse<SupplierResponse>> create(
            @RequestBody SupplierRequest request) {
        return ResponseEntity.ok(ApiResponse.success(supplierService.create(request)));
    }

    // PUT /api/suppliers/{id}
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<SupplierResponse>> update(
            @PathVariable Long id,
            @RequestBody SupplierRequest request) {
        return ResponseEntity.ok(ApiResponse.success(supplierService.update(id, request)));
    }

    // DELETE /api/suppliers/{id}
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<String>> delete(
            @PathVariable Long id) {
        supplierService.delete(id);
        return ResponseEntity.ok(ApiResponse.success("Xóa nhà cung cấp thành công!"));
    }
}
