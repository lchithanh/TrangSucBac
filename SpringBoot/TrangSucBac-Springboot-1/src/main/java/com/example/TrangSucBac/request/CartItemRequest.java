package com.example.TrangSucBac.request;

public class CartItemRequest {
    private Long variantId;
    private Integer quantity;

    public CartItemRequest() {}

    public Long getVariantId() { return variantId; }
    public void setVariantId(Long variantId) { this.variantId = variantId; }

    public Integer getQuantity() { return quantity; }
    public void setQuantity(Integer quantity) { this.quantity = quantity; }
}
