package com.example.TrangSucBac.response;

import java.util.List;

public class CartResponse {
    private Long id;
    private List<CartItemResponse> items;
    private int totalItems;

    public CartResponse() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public List<CartItemResponse> getItems() { return items; }
    public void setItems(List<CartItemResponse> items) { this.items = items; }

    public int getTotalItems() { return totalItems; }
    public void setTotalItems(int totalItems) { this.totalItems = totalItems; }
}
