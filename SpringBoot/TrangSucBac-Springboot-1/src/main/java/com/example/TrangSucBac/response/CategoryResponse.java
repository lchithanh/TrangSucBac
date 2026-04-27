package com.example.TrangSucBac.response;

import java.util.List;

public class CategoryResponse {
    private Long id;
    private String name;
    private String slug;
    private List<SubcategoryResponse> subcategories;

    public CategoryResponse() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getSlug() { return slug; }
    public void setSlug(String slug) { this.slug = slug; }

    public List<SubcategoryResponse> getSubcategories() { return subcategories; }
    public void setSubcategories(List<SubcategoryResponse> subcategories) { this.subcategories = subcategories; }
}
