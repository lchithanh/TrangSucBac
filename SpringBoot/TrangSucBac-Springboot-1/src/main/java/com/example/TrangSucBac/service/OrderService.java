package com.example.TrangSucBac.service;

import com.example.TrangSucBac.exception.ResourceNotFoundException;
import com.example.TrangSucBac.model.*;
import com.example.TrangSucBac.repository.*;
import com.example.TrangSucBac.request.OrderRequest;
import com.example.TrangSucBac.response.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
public class OrderService {

    private final OrderRepository orderRepository;
    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final UserRepository userRepository;
    private final ProductVariantRepository variantRepository;
    private final OrderLogRepository orderLogRepository;

    public OrderService(OrderRepository orderRepository,
                        CartRepository cartRepository,
                        CartItemRepository cartItemRepository,
                        UserRepository userRepository,
                        ProductVariantRepository variantRepository,
                        OrderLogRepository orderLogRepository) {
        this.orderRepository = orderRepository;
        this.cartRepository = cartRepository;
        this.cartItemRepository = cartItemRepository;
        this.userRepository = userRepository;
        this.variantRepository = variantRepository;
        this.orderLogRepository = orderLogRepository;
    }

 // ================= GET ALL =================
   @Transactional(readOnly = true)
public Page<OrderResponse> getAll(String keyword, String status,
                                   String fromDate, String toDate,
                                   Pageable pageable) {
    Order.OrderStatus st = null;
    if (status != null && !status.isBlank()) {
        try {
            st = Order.OrderStatus.valueOf(status.toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new RuntimeException("Invalid status: " + status);
        }
    }

    String kw = (keyword == null || keyword.isBlank()) ? null : keyword.trim();

    LocalDateTime from = (fromDate != null && !fromDate.isBlank())
            ? LocalDate.parse(fromDate).atStartOfDay()
            : null;

    LocalDateTime to = (toDate != null && !toDate.isBlank())
            ? LocalDate.parse(toDate).atTime(23, 59, 59)
            : null;

    Page<Order> page = orderRepository.searchOrders(kw, st, from, to, pageable);

    List<Long> ids = page.getContent().stream().map(Order::getId).toList();
    if (ids.isEmpty()) return page.map(this::map);

    List<Order> withItems = orderRepository.findWithItemsByIds(ids);
    java.util.Map<Long, Order> orderMap = withItems.stream()
            .collect(java.util.stream.Collectors.toMap(Order::getId, o -> o));

    List<OrderResponse> responses = ids.stream()
            .map(id -> map(orderMap.get(id)))
            .toList();

    return new org.springframework.data.domain.PageImpl<>(
            responses, pageable, page.getTotalElements()
    );
}
    

    
    // ================= CREATE ORDER =================
    @Transactional
    public OrderResponse createOrder(Long userId, OrderRequest req) {

        Cart cart = cartRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Cart", userId));

        if (cart.getCartItems() == null || cart.getCartItems().isEmpty()) {
            throw new RuntimeException("Cart is empty");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", userId));

        Order order = new Order();
        order.setUser(user);
        order.setShippingAddress(req.getShippingAddress());
        order.setPhone(req.getPhone());
        order.setOrderCode("ORD-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        order.setStatus(Order.OrderStatus.PENDING);

        List<OrderItem> items = new ArrayList<>();
        BigDecimal total = BigDecimal.ZERO;

        for (CartItem ci : cart.getCartItems()) {
            ProductVariant v = ci.getVariant();

            if (!Boolean.TRUE.equals(v.getActive())) {
                throw new RuntimeException("Variant '" + v.getName() + "' is disabled");
            }
            if (v.getStock() < ci.getQuantity()) {
                throw new RuntimeException("Not enough stock for variant: " + v.getName());
            }

            OrderItem item = new OrderItem();
            item.setOrder(order);
            item.setVariant(v);
            item.setQuantity(ci.getQuantity());
            item.setPrice(v.getPrice());

            total = total.add(v.getPrice().multiply(BigDecimal.valueOf(ci.getQuantity())));
            items.add(item);
        }

        order.setItems(items);
        order.setTotalPrice(total);
        orderRepository.save(order);
        cartItemRepository.deleteByCartId(cart.getId());

        return map(order);
    }

    // ================= UPDATE STATUS =================
    @Transactional
    public OrderResponse updateStatus(Long id, String status) {

        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Order", id));

        Order.OrderStatus current = order.getStatus();
        Order.OrderStatus next;

        try {
            next = Order.OrderStatus.valueOf(status.toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new RuntimeException("Invalid status: " + status);
        }

        if (current == Order.OrderStatus.COMPLETED ||
            current == Order.OrderStatus.CANCELLED) {
            throw new RuntimeException("Cannot update a finished order");
        }

        boolean valid = switch (current) {
            case PENDING   -> next == Order.OrderStatus.CONFIRMED
                           || next == Order.OrderStatus.CANCELLED;
            case CONFIRMED -> next == Order.OrderStatus.SHIPPING
                           || next == Order.OrderStatus.CANCELLED;
            case SHIPPING  -> next == Order.OrderStatus.COMPLETED;
            default        -> false;
        };

        if (!valid) {
            throw new RuntimeException(
                "Invalid status transition: " + current + " → " + next
            );
        }

        // TRỪ KHO khi PENDING → CONFIRMED
        if (current == Order.OrderStatus.PENDING &&
            next == Order.OrderStatus.CONFIRMED) {

            if (order.getItems() == null || order.getItems().isEmpty()) {
                throw new RuntimeException("Order has no items");
            }

            for (OrderItem item : order.getItems()) {
                ProductVariant v = variantRepository.findById(item.getVariant().getId())
                        .orElseThrow(() -> new ResourceNotFoundException("Variant", item.getVariant().getId()));

                if (v.getStock() < item.getQuantity()) {
                    throw new RuntimeException("Out of stock for variant: " + v.getName());
                }

                v.setStock(v.getStock() - item.getQuantity());
                variantRepository.save(v);
            }
        }

        // HOÀN KHO khi CONFIRMED → CANCELLED
        if (next == Order.OrderStatus.CANCELLED &&
            current == Order.OrderStatus.CONFIRMED) {

            if (order.getItems() != null) {
                for (OrderItem item : order.getItems()) {
                    ProductVariant v = variantRepository.findById(item.getVariant().getId())
                            .orElseThrow(() -> new ResourceNotFoundException("Variant", item.getVariant().getId()));

                    v.setStock(v.getStock() + item.getQuantity());
                    variantRepository.save(v);
                }
            }
        }

        // GHI LOG
        OrderLog log = new OrderLog();
        log.setOrderId(order.getId());
        log.setFromStatus(current.name());
        log.setToStatus(next.name());
        log.setCreatedAt(LocalDateTime.now());
        orderLogRepository.save(log);

        order.setStatus(next);
        order.setUpdatedAt(LocalDateTime.now());
        orderRepository.save(order);

        return map(order);
    }

    // ================= USER ORDERS =================
    @Transactional(readOnly = true)
    public List<OrderResponse> getByUser(Long userId) {
        return orderRepository.findByUserId(userId)
                .stream()
                .map(this::map)
                .toList();
    }

    // ================= MAPPER =================
   private OrderResponse map(Order o) {
    OrderResponse r = new OrderResponse();
    r.setId(o.getId());
    r.setOrderCode(o.getOrderCode());
    r.setStatus(o.getStatus().name());
    r.setTotalPrice(o.getTotalPrice());
    r.setShippingAddress(o.getShippingAddress());
    r.setPhone(o.getPhone());
    r.setCreatedAt(o.getCreatedAt());
    r.setUpdatedAt(o.getUpdatedAt());

    // Thêm dòng này
    if (o.getUser() != null) {
        r.setUserName(o.getUser().getName());
    }

    if (o.getItems() != null) {
        r.setItems(o.getItems().stream().map(i -> {
            OrderItemResponse ir = new OrderItemResponse();
            ir.setId(i.getId());
            ir.setProductName(i.getVariant().getProduct().getName());
            ir.setVariantName(i.getVariant().getName());
            ir.setQuantity(i.getQuantity());
            ir.setPrice(i.getPrice());
            ir.setSubtotal(i.getPrice().multiply(BigDecimal.valueOf(i.getQuantity())));
            return ir;
        }).toList());
    }

    return r;
}
}
