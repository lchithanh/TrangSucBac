package com.example.TrangSucBac.repository;

import com.example.TrangSucBac.model.Product;
import com.example.TrangSucBac.model.ProductVariant;
import jakarta.persistence.criteria.Join;
import jakarta.persistence.criteria.JoinType;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

public class ProductSpecification {

    public static Specification<Product> filter(
            String keyword,
            Long categoryId,
            Long subcategoryId,
            Double minPrice,
            Double maxPrice
    ) {
        return (root, query, cb) -> {
            // Ensure distinct results when joining with variants
            query.distinct(true);

            List<Predicate> predicates = new ArrayList<>();

            // Keyword search in name and description
            if (keyword != null && !keyword.isBlank()) {
                String likePattern = "%" + keyword.toLowerCase() + "%";
                Predicate nameMatch = cb.like(cb.lower(root.get("name")), likePattern);
                Predicate descMatch = cb.like(cb.lower(root.get("description")), likePattern);
                predicates.add(cb.or(nameMatch, descMatch));
            }

            // Category filter
            if (categoryId != null) {
                predicates.add(cb.equal(root.get("category").get("id"), categoryId));
            }

            // Subcategory filter
            if (subcategoryId != null) {
                predicates.add(cb.equal(root.get("subcategory").get("id"), subcategoryId));
            }

            // Price range filter (check active variants)
            if (minPrice != null || maxPrice != null) {
                Join<Product, ProductVariant> variantJoin = root.join("variants", JoinType.INNER);
                predicates.add(cb.equal(variantJoin.get("active"), true));

                if (minPrice != null) {
                    predicates.add(cb.greaterThanOrEqualTo(variantJoin.get("price"), BigDecimal.valueOf(minPrice)));
                }
                if (maxPrice != null) {
                    predicates.add(cb.lessThanOrEqualTo(variantJoin.get("price"), BigDecimal.valueOf(maxPrice)));
                }
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }
}

