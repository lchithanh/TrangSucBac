package com.example.TrangSucBac.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.example.TrangSucBac.request.SubcategoryRequest;
import com.example.TrangSucBac.response.ApiResponse;
import com.example.TrangSucBac.response.SubcategoryResponse;
import com.example.TrangSucBac.service.SubcategoryService;

import java.util.List;

@RestController
@RequestMapping("/api/subcategories")
public class SubcategoryController {

    private final SubcategoryService subcategoryService;

    public SubcategoryController(SubcategoryService subcategoryService) {
        this.subcategoryService = subcategoryService;
    }

    // GET /api/subcategories
    @GetMapping
    public ResponseEntity<ApiResponse<List<SubcategoryResponse>>> getAll() {
        return ResponseEntity.ok(ApiResponse.success(subcategoryService.getAll()));
    }

    // GET /api/subcategories/category/{categoryId}
    @GetMapping("/category/{categoryId}")
    public ResponseEntity<ApiResponse<List<SubcategoryResponse>>> getByCategory(
            @PathVariable Long categoryId) {
        return ResponseEntity.ok(ApiResponse.success(subcategoryService.getByCategory(categoryId)));
    }

    // POST /api/subcategories
    @PostMapping
    public ResponseEntity<ApiResponse<SubcategoryResponse>> create(
            @RequestBody SubcategoryRequest request) {
        return ResponseEntity.ok(ApiResponse.success(subcategoryService.create(request)));
    }

    // PUT /api/subcategories/{id}
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<SubcategoryResponse>> update(
            @PathVariable Long id,
            @RequestBody SubcategoryRequest request) {
        return ResponseEntity.ok(ApiResponse.success(subcategoryService.update(id, request)));
    }

    // DELETE /api/subcategories/{id}
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<String>> delete(
            @PathVariable Long id) {
        subcategoryService.delete(id);
        return ResponseEntity.ok(ApiResponse.success("Xóa danh mục con thành công!"));
    }
}
