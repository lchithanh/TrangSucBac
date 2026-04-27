package com.example.TrangSucBac.repository;

import com.example.TrangSucBac.model.Order;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

public interface OrderRepository extends JpaRepository<Order, Long> {

    // Dùng cho getByUser — fetch items luôn, không phân trang
    @Query("""
        SELECT DISTINCT o FROM Order o
        LEFT JOIN FETCH o.items i
        LEFT JOIN FETCH i.variant v
        LEFT JOIN FETCH v.product
        WHERE o.user.id = :userId
        ORDER BY o.createdAt DESC
    """)
    List<Order> findByUserId(@Param("userId") Long userId);

    // Dùng cho getAll — KHÔNG fetch items (tránh HHH90003004)
    @Query(
    	    value = """
    	        SELECT o FROM Order o
    	        WHERE (:keyword IS NULL OR :keyword = '' OR o.orderCode LIKE %:keyword%)
    	        AND (:status IS NULL OR o.status = :status)
    	        AND (:fromDate IS NULL OR o.createdAt >= :fromDate)
    	        AND (:toDate IS NULL OR o.createdAt <= :toDate)
    	        ORDER BY o.createdAt DESC
    	    """,
    	    countQuery = """
    	        SELECT COUNT(o) FROM Order o
    	        WHERE (:keyword IS NULL OR :keyword = '' OR o.orderCode LIKE %:keyword%)
    	        AND (:status IS NULL OR o.status = :status)
    	        AND (:fromDate IS NULL OR o.createdAt >= :fromDate)
    	        AND (:toDate IS NULL OR o.createdAt <= :toDate)
    	    """
    	)
    	Page<Order> searchOrders(
    	        @Param("keyword") String keyword,
    	        @Param("status") Order.OrderStatus status,
    	        @Param("fromDate") LocalDateTime fromDate,
    	        @Param("toDate") LocalDateTime toDate,
    	        Pageable pageable
    	);

    // Fetch items theo danh sách id — dùng sau khi đã phân trang
    @Query("""
        SELECT DISTINCT o FROM Order o
        LEFT JOIN FETCH o.items i
        LEFT JOIN FETCH i.variant v
        LEFT JOIN FETCH v.product
        WHERE o.id IN :ids
    """)
    List<Order> findWithItemsByIds(@Param("ids") List<Long> ids);
}