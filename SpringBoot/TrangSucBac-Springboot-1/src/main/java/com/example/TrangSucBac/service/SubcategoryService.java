package com.example.TrangSucBac.service;

import org.springframework.stereotype.Service;

import com.example.TrangSucBac.exception.ResourceNotFoundException;
import com.example.TrangSucBac.model.Category;
import com.example.TrangSucBac.model.Subcategory;
import com.example.TrangSucBac.repository.CategoryRepository;
import com.example.TrangSucBac.repository.SubcategoryRepository;
import com.example.TrangSucBac.request.SubcategoryRequest;
import com.example.TrangSucBac.response.SubcategoryResponse;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class SubcategoryService {

    private final SubcategoryRepository subcategoryRepository;
    private final CategoryRepository categoryRepository;

    public SubcategoryService(SubcategoryRepository subcategoryRepository,
                              CategoryRepository categoryRepository) {
        this.subcategoryRepository = subcategoryRepository;
        this.categoryRepository = categoryRepository;
    }

    public List<SubcategoryResponse> getAll() {
        return subcategoryRepository.findAll()
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public List<SubcategoryResponse> getByCategory(Long categoryId) {
        return subcategoryRepository.findByCategoryId(categoryId)
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public SubcategoryResponse create(SubcategoryRequest request) {
        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Danh mục", request.getCategoryId()));

        Subcategory subcategory = new Subcategory();
        subcategory.setCategory(category);
        subcategory.setName(request.getName());
        subcategory.setSlug(request.getSlug());
        subcategoryRepository.save(subcategory);
        return toResponse(subcategory);
    }

    public SubcategoryResponse update(Long id, SubcategoryRequest request) {
        Subcategory subcategory = subcategoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Danh mục con", id));

        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Danh mục", request.getCategoryId()));

        subcategory.setCategory(category);
        subcategory.setName(request.getName());
        subcategory.setSlug(request.getSlug());
        subcategoryRepository.save(subcategory);
        return toResponse(subcategory);
    }

    public void delete(Long id) {
        if (!subcategoryRepository.existsById(id)) {
            throw new ResourceNotFoundException("Danh mục con", id);
        }
        subcategoryRepository.deleteById(id);
    }

    private SubcategoryResponse toResponse(Subcategory subcategory) {
        SubcategoryResponse res = new SubcategoryResponse();
        res.setId(subcategory.getId());
        if (subcategory.getCategory() != null) {
            res.setCategoryId(subcategory.getCategory().getId());
            res.setCategoryName(subcategory.getCategory().getName());
        }
        res.setName(subcategory.getName());
        res.setSlug(subcategory.getSlug());
        return res;
    }
}
