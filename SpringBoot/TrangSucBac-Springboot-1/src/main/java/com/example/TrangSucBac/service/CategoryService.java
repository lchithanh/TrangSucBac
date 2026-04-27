package com.example.TrangSucBac.service;

import com.example.TrangSucBac.exception.ResourceNotFoundException;
import com.example.TrangSucBac.model.Category;
import com.example.TrangSucBac.repository.CategoryRepository;
import com.example.TrangSucBac.request.CategoryRequest;
import com.example.TrangSucBac.response.CategoryResponse;
import com.example.TrangSucBac.response.SubcategoryResponse;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class CategoryService {

    private final CategoryRepository categoryRepository;

    public CategoryService(CategoryRepository categoryRepository) {
        this.categoryRepository = categoryRepository;
    }

    public List<CategoryResponse> getAll() {
        return categoryRepository.findAll()
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public CategoryResponse create(CategoryRequest request) {
        Category category = new Category();
        category.setName(request.getName());
        category.setSlug(request.getSlug());
        categoryRepository.save(category);
        return toResponse(category);
    }

    public CategoryResponse update(Long id, CategoryRequest request) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Danh mục", id));
        category.setName(request.getName());
        category.setSlug(request.getSlug());
        categoryRepository.save(category);
        return toResponse(category);
    }

    public void delete(Long id) {
        if (!categoryRepository.existsById(id)) {
            throw new ResourceNotFoundException("Danh mục", id);
        }
        categoryRepository.deleteById(id);
    }

    private CategoryResponse toResponse(Category category) {
        CategoryResponse res = new CategoryResponse();
        res.setId(category.getId());
        res.setName(category.getName());
        res.setSlug(category.getSlug());
        if (category.getSubcategories() != null) {
            List<SubcategoryResponse> subs = category.getSubcategories()
                    .stream()
                    .map(s -> {
                        SubcategoryResponse sr = new SubcategoryResponse();
                        sr.setId(s.getId());
                        sr.setName(s.getName());
                        sr.setSlug(s.getSlug());
                        return sr;
                    })
                    .collect(Collectors.toList());
            res.setSubcategories(subs);
        }
        return res;
    }
}