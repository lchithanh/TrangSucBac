package com.example.TrangSucBac.service;

import com.example.TrangSucBac.exception.ResourceNotFoundException;
import com.example.TrangSucBac.model.Category;
import com.example.TrangSucBac.model.Product;
import com.example.TrangSucBac.model.ProductImage;
import com.example.TrangSucBac.model.ProductVariant;
import com.example.TrangSucBac.model.Subcategory;
import com.example.TrangSucBac.model.Supplier;
import com.example.TrangSucBac.repository.CartItemRepository;
import com.example.TrangSucBac.repository.CategoryRepository;
import com.example.TrangSucBac.repository.ProductImageRepository;
import com.example.TrangSucBac.repository.ProductRepository;
import com.example.TrangSucBac.repository.ProductSpecification;
import com.example.TrangSucBac.repository.ProductVariantRepository;
import com.example.TrangSucBac.repository.SubcategoryRepository;
import com.example.TrangSucBac.repository.SupplierRepository;
import com.example.TrangSucBac.request.ProductRequest;
import com.example.TrangSucBac.request.VariantRequest;
import com.example.TrangSucBac.response.ImageResponse;
import com.example.TrangSucBac.response.ProductResponse;
import com.example.TrangSucBac.response.VariantResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;

@Service
public class ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final SubcategoryRepository subcategoryRepository;
    private final SupplierRepository supplierRepository;
    private final ProductImageRepository productImageRepository;
    private final ProductVariantRepository productVariantRepository;
    private final CartItemRepository cartItemRepository;

    public ProductService(ProductRepository productRepository,
                          CategoryRepository categoryRepository,
                          SubcategoryRepository subcategoryRepository,
                          SupplierRepository supplierRepository,
                          ProductImageRepository productImageRepository,
                          ProductVariantRepository productVariantRepository,
                          CartItemRepository cartItemRepository) {
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
        this.subcategoryRepository = subcategoryRepository;
        this.supplierRepository = supplierRepository;
        this.productImageRepository = productImageRepository;
        this.productVariantRepository = productVariantRepository;
        this.cartItemRepository = cartItemRepository;
    }

    /** Admin: lấy toàn bộ, không phân trang */
    public List<ProductResponse> getAll() {
        return productRepository.findAll(Sort.by("updatedAt").descending())
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    public ProductResponse getById(Long id) {
        return mapToResponse(findProduct(id));
    }

    /** Storefront: filter + sort + phân trang */
    public Page<ProductResponse> searchProducts(
            String keyword,
            Long categoryId,
            Long subcategoryId,
            Double minPrice,
            Double maxPrice,
            String sortBy,
            int page,
            int size
    ) {
        var spec = ProductSpecification.filter(keyword, categoryId, subcategoryId, minPrice, maxPrice);

        if ("price-asc".equals(sortBy) || "price-desc".equals(sortBy)) {
            // Sort theo giá min variant — phải tính in-memory
            List<ProductResponse> all = productRepository.findAll(spec)
                    .stream()
                    .map(this::mapToResponse)
                    .sorted((a, b) -> {
                        double minA = minVariantPrice(a);
                        double minB = minVariantPrice(b);
                        return "price-asc".equals(sortBy)
                                ? Double.compare(minA, minB)
                                : Double.compare(minB, minA);
                    })
                    .toList();
            return manualPaginate(all, page, size);
        }

        // Mặc định: mới nhất trước
        Pageable pageable = PageRequest.of(page, size, Sort.by("updatedAt").descending());
        return productRepository.findAll(spec, pageable).map(this::mapToResponse);
    }

    @Transactional
    public ProductResponse create(ProductRequest request, List<MultipartFile> images) {
        Product product = new Product();
        applyBasicFields(product, request);
        applyRelations(product, request);

        product = productRepository.save(product);
        replaceVariants(product, request.getVariants());
        replaceImages(product, images);

        return mapToResponse(productRepository.save(product));
    }

    @Transactional
    public ProductResponse update(Long id, ProductRequest request, List<MultipartFile> images) {
        Product product = findProduct(id);
        applyBasicFields(product, request);
        applyRelations(product, request);
        product.setUpdatedAt(LocalDateTime.now());
        replaceVariants(product, request.getVariants());
        replaceImages(product, images);
        return mapToResponse(productRepository.save(product));
    }

    @Transactional
    public void deleteImage(Long productId, Long imageId) {
        Product product = findProduct(productId);
        ProductImage image = productImageRepository.findById(imageId)
                .orElseThrow(() -> new ResourceNotFoundException("ProductImage", imageId));

        if (!image.getProduct().getId().equals(productId)) {
            throw new IllegalArgumentException("Image does not belong to product");
        }

        // Nếu xóa ảnh main → chuyển ảnh kế tiếp làm main
        if (Boolean.TRUE.equals(image.getIsMain())) {
            product.getImages().stream()
                    .filter(img -> !img.getId().equals(imageId))
                    .findFirst()
                    .ifPresent(img -> img.setIsMain(true));
        }

        product.getImages().removeIf(img -> img.getId().equals(imageId));
        productImageRepository.deleteById(imageId);

        try {
            String fileName = image.getImageUrl().replace("/uploads/", "");
            Files.deleteIfExists(Paths.get("uploads").resolve(fileName));
        } catch (IOException ignored) {}
    }

    public void delete(Long id) {
        productRepository.delete(findProduct(id));
    }

    // ─── Private helpers ──────────────────────────────────────────────────────

    private void applyBasicFields(Product product, ProductRequest request) {
        product.setName(request.getName());
        product.setDescription(request.getDescription());
    }

    private void applyRelations(Product product, ProductRequest request) {
        product.setCategory(findCategory(request.getCategoryId()));
        product.setSubcategory(request.getSubcategoryId() != null ? findSubcategory(request.getSubcategoryId()) : null);
        product.setSupplier(request.getSupplierId() != null ? findSupplier(request.getSupplierId()) : null);
    }

    private void replaceVariants(Product product, List<VariantRequest> variants) {
        if (variants == null) return;
        if (product.getVariants() == null) product.setVariants(new ArrayList<>());

        List<ProductVariant> current = product.getVariants();
        Set<Long> keepIds = new HashSet<>();

        for (VariantRequest req : variants) {
            ProductVariant pv = (req.getId() != null)
                    ? current.stream().filter(v -> req.getId().equals(v.getId())).findFirst().orElse(null)
                    : null;

            if (pv == null) {
                pv = new ProductVariant();
                pv.setProduct(product);
                current.add(pv);
            }

            pv.setName(req.getName());
            pv.setPrice(req.getPrice());
            pv.setStock(req.getStock());
            pv.setActive(true);

            if (pv.getId() != null) keepIds.add(pv.getId());
        }

        // Soft-delete các variant không còn trong request
        current.stream()
               .filter(v -> v.getId() != null && !keepIds.contains(v.getId()))
               .forEach(v -> v.setActive(false));
    }

    private void replaceImages(Product product, List<MultipartFile> files) {
        if (files == null || files.isEmpty()) return;
        if (product.getImages() == null) product.setImages(new ArrayList<>());

        boolean noMainYet = product.getImages().stream()
                .noneMatch(img -> Boolean.TRUE.equals(img.getIsMain()));

        for (MultipartFile file : files) {
            if (file == null || file.isEmpty()) continue;

            ProductImage image = new ProductImage();
            image.setProduct(product);
            image.setImageUrl("/uploads/" + storeFile(file));
            image.setIsMain(noMainYet);
            product.getImages().add(image);
            noMainYet = false;
        }
    }

    private String storeFile(MultipartFile file) {
        try {
            Path uploadDir = Paths.get("uploads");
            Files.createDirectories(uploadDir);
            String original = file.getOriginalFilename();
            String safe = original == null ? "image" : Paths.get(original).getFileName().toString();
            String fileName = UUID.randomUUID() + "_" + safe;
            Files.copy(file.getInputStream(), uploadDir.resolve(fileName), StandardCopyOption.REPLACE_EXISTING);
            return fileName;
        } catch (IOException e) {
            throw new RuntimeException("Upload file error", e);
        }
    }

    private double minVariantPrice(ProductResponse p) {
        if (p.getVariants() == null || p.getVariants().isEmpty()) return 0;
        return p.getVariants().stream()
                .mapToDouble(v -> v.getPrice() != null ? v.getPrice().doubleValue() : 0.0)
                .min().orElse(0);
    }

    private Page<ProductResponse> manualPaginate(List<ProductResponse> list, int page, int size) {
        int start = page * size;
        int total = list.size();
        if (start >= total) return new PageImpl<>(List.of(), PageRequest.of(page, size), total);
        return new PageImpl<>(list.subList(start, Math.min(start + size, total)), PageRequest.of(page, size), total);
    }

    private ProductResponse mapToResponse(Product product) {
        ProductResponse res = new ProductResponse();
        res.setId(product.getId());
        res.setName(product.getName());
        res.setDescription(product.getDescription());
        res.setUpdatedAt(product.getUpdatedAt() != null ? product.getUpdatedAt() : product.getCreatedAt());

        if (product.getCategory() != null) {
            res.setCategoryId(product.getCategory().getId());
            res.setCategoryName(product.getCategory().getName());
        }
        if (product.getSubcategory() != null) {
            res.setSubcategoryId(product.getSubcategory().getId());
            res.setSubcategoryName(product.getSubcategory().getName());
        }
        if (product.getSupplier() != null) {
            res.setSupplierId(product.getSupplier().getId());
            res.setSupplierName(product.getSupplier().getName());
        }

        res.setVariants(
            product.getVariants() == null ? List.of() :
                product.getVariants().stream()
                    .filter(v -> Boolean.TRUE.equals(v.getActive()))
                    .map(v -> {
                        VariantResponse vr = new VariantResponse();
                        vr.setId(v.getId());
                        vr.setName(v.getName());
                        vr.setPrice(v.getPrice());
                        vr.setStock(v.getStock());
                        vr.setActive(v.getActive());
                        return vr;
                    }).toList()
        );

        List<ImageResponse> imgs = product.getImages() == null ? List.of() :
            product.getImages().stream()
                .map(img -> new ImageResponse(img.getId(), img.getImageUrl(), img.getIsMain()))
                .toList();

        res.setImages(imgs);
        res.setImageUrls(imgs.stream().map(ImageResponse::getUrl).toList());
        return res;
    }

    private Product findProduct(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product", id));
    }

    private Category findCategory(Long id) {
        return categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category", id));
    }

    private Subcategory findSubcategory(Long id) {
        return subcategoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Subcategory", id));
    }

    private Supplier findSupplier(Long id) {
        return supplierRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Supplier", id));
    }
}