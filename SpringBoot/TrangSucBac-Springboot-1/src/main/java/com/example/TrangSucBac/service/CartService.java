package com.example.TrangSucBac.service;

import org.springframework.stereotype.Service;

import com.example.TrangSucBac.exception.ResourceNotFoundException;
import com.example.TrangSucBac.model.*;
import com.example.TrangSucBac.repository.*;
import com.example.TrangSucBac.request.CartItemRequest;
import com.example.TrangSucBac.response.CartItemResponse;
import com.example.TrangSucBac.response.CartResponse;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class CartService {

    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final ProductVariantRepository variantRepository;
    private final UserRepository userRepository;

    public CartService(CartRepository cartRepository,
                       CartItemRepository cartItemRepository,
                       ProductVariantRepository variantRepository,
                       UserRepository userRepository) {
        this.cartRepository = cartRepository;
        this.cartItemRepository = cartItemRepository;
        this.variantRepository = variantRepository;
        this.userRepository = userRepository;
    }

    // Lấy giỏ hàng
    public CartResponse getCart(Long userId) {
        Cart cart = cartRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Giỏ hàng", userId));
        return toResponse(cart);
    }

    // Thêm vào giỏ hàng
    public CartResponse addItem(Long userId, CartItemRequest request) {

        if (request.getQuantity() == null || request.getQuantity() <= 0) {
            throw new IllegalArgumentException("Quantity invalid");
        }

        Cart cart = cartRepository.findByUserId(userId)
                .orElseGet(() -> {
                    User user = userRepository.findById(userId)
                            .orElseThrow(() -> new ResourceNotFoundException("User", userId));
                    Cart newCart = new Cart();
                    newCart.setUser(user);
                    return cartRepository.save(newCart);
                });

        ProductVariant variant = variantRepository.findById(request.getVariantId())
                .orElseThrow(() -> new ResourceNotFoundException("Variant", request.getVariantId()));

        // Check if variant is active
        if (variant.getActive() == null || !variant.getActive()) {
            throw new IllegalArgumentException("Biến thể sản phẩm này đã ngừng kinh doanh");
        }

        CartItem item = cartItemRepository
                .findByCartIdAndVariantId(cart.getId(), request.getVariantId())
                .orElse(null);

        if (item != null) {
            item.setQuantity(item.getQuantity() + request.getQuantity());
        } else {
            item = new CartItem();
            item.setCart(cart);
            item.setVariant(variant);
            item.setQuantity(request.getQuantity());
        }

        cartItemRepository.save(item);

        // FIX: KHÔNG dùng .get()
        Cart updatedCart = cartRepository.findById(cart.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Cart", cart.getId()));

        return toResponse(updatedCart);
    }

    // Xóa item
    public void removeItem(Long itemId) {

        CartItem item = cartItemRepository.findById(itemId)
                .orElseThrow(() -> new ResourceNotFoundException("Cart item", itemId));

        cartItemRepository.delete(item);
    }

    // Update item
    public CartResponse updateItem(Long itemId, CartItemRequest request) {

        if (request.getQuantity() == null || request.getQuantity() < 1) {
            throw new IllegalArgumentException("Số lượng phải lớn hơn 0");
        }

        CartItem item = cartItemRepository.findById(itemId)
                .orElseThrow(() -> new ResourceNotFoundException("Cart item", itemId));

        item.setQuantity(request.getQuantity());
        cartItemRepository.save(item);

        // FIX SAFE
        Cart cart = cartRepository.findById(item.getCart().getId())
                .orElseThrow(() -> new ResourceNotFoundException("Cart", item.getCart().getId()));

        return toResponse(cart);
    }

    // DTO mapping
    private CartResponse toResponse(Cart cart) {
        CartResponse res = new CartResponse();
        res.setId(cart.getId());

        if (cart.getCartItems() != null) {
            List<CartItemResponse> items = cart.getCartItems()
                    .stream()
                    .map(item -> {
                        CartItemResponse ir = new CartItemResponse();
                        ir.setId(item.getId());
                        ir.setVariantId(item.getVariant().getId());
                        ir.setVariantName(item.getVariant().getName());
                        ir.setProductName(item.getVariant().getProduct().getName());

                        if (item.getVariant().getProduct().getImages() != null
                                && !item.getVariant().getProduct().getImages().isEmpty()) {
                            ir.setImageUrl(item.getVariant().getProduct().getImages().get(0).getImageUrl());
                        }

                        ir.setPrice(item.getVariant().getPrice());
                        ir.setQuantity(item.getQuantity());
                        ir.setSubtotal(
                                item.getVariant().getPrice()
                                        .multiply(BigDecimal.valueOf(item.getQuantity()))
                        );
                        return ir;
                    })
                    .collect(Collectors.toList());

            res.setItems(items);
            res.setTotalItems(items.size());
        }

        return res;
    }
}
