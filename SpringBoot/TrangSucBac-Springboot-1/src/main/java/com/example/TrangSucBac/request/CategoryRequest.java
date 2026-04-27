package com.example.TrangSucBac.request;

public class CategoryRequest {
    private String name;
    private String slug;

    public CategoryRequest() {}

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getSlug() { return slug; }
    public void setSlug(String slug) { this.slug = slug; }
}
