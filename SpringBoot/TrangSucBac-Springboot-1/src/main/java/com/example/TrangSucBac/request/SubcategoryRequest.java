package com.example.TrangSucBac.request;

public class SubcategoryRequest {
    private Long categoryId;
    private String name;
    private String slug;

    public SubcategoryRequest() {}

    public Long getCategoryId() { return categoryId; }
    public void setCategoryId(Long categoryId) { this.categoryId = categoryId; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getSlug() { return slug; }
    public void setSlug(String slug) { this.slug = slug; }
}
