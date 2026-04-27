package com.example.TrangSucBac.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.example.TrangSucBac.request.CartItemRequest;
import com.example.TrangSucBac.response.ApiResponse;
import com.example.TrangSucBac.response.CartResponse;
import com.example.TrangSucBac.service.CartService;

@RestController
@RequestMapping("/api/cart")
public class CartController {

    private final CartService cartService;

    public CartController(CartService cartService) {
        this.cartService = cartService;
    }

    // GET /api/cart/{userId}
    @GetMapping("/{userId}")
    public ResponseEntity<ApiResponse<CartResponse>> getCart(
            @PathVariable Long userId) {
        return ResponseEntity.ok(ApiResponse.success(cartService.getCart(userId)));
    }

    // POST /api/cart/{userId}/add
    @PostMapping("/{userId}/add")
    public ResponseEntity<ApiResponse<CartResponse>> addItem(
            @PathVariable Long userId,
            @RequestBody CartItemRequest request) {

        if (userId == null) {
            throw new IllegalArgumentException("userId is null");
        }

        if (request.getVariantId() == null || request.getQuantity() == null) {
            throw new IllegalArgumentException("Invalid request");
        }

        return ResponseEntity.ok(
            ApiResponse.success(cartService.addItem(userId, request))
        );
    }

    // PUT /api/cart/item/{itemId}
    @PutMapping("/item/{itemId}")
    public ResponseEntity<ApiResponse<CartResponse>> updateItem(
            @PathVariable Long itemId,
            @RequestBody CartItemRequest request) {
        return ResponseEntity.ok(ApiResponse.success(cartService.updateItem(itemId, request)));
    }

    // DELETE /api/cart/item/{itemId}
    @DeleteMapping("/item/{itemId}")
    public ResponseEntity<ApiResponse<String>> removeItem(
            @PathVariable Long itemId) {
        cartService.removeItem(itemId);
        return ResponseEntity.ok(ApiResponse.success("Đã xóa khỏi giỏ hàng!"));
    }
}
