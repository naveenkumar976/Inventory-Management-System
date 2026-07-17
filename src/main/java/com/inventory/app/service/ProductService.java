package com.inventory.app.service;

import com.inventory.app.dto.ProductDTO;
import com.inventory.app.dto.ProductRequest;
import com.inventory.app.entity.Category;
import com.inventory.app.entity.Product;
import com.inventory.app.entity.Supplier;
import com.inventory.app.exception.ResourceNotFoundException;
import com.inventory.app.repository.CategoryRepository;
import com.inventory.app.repository.ProductRepository;
import com.inventory.app.repository.SupplierRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.Comparator;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final SupplierRepository supplierRepository;

    // ─── Mapper ──────────────────────────────────────────────────────────────

    public ProductDTO toDTO(Product p) {
        boolean lowStock = p.getMinStockLevel() != null && p.getQuantity() <= p.getMinStockLevel();
        return new ProductDTO(
                p.getId(),
                p.getName(),
                p.getDescription(),
                p.getSku(),
                p.getPrice(),
                p.getQuantity(),
                p.getMinStockLevel(),
                p.getCategory() != null ? p.getCategory().getId() : null,
                p.getCategory() != null ? p.getCategory().getName() : null,
                p.getSupplier() != null ? p.getSupplier().getId() : null,
                p.getSupplier() != null ? p.getSupplier().getName() : null,
                p.getCreatedAt(),
                p.getUpdatedAt(),
                lowStock
        );
    }

    // ─── Read Operations ─────────────────────────────────────────────────────

    @Transactional(readOnly = true)
    public List<ProductDTO> getAll() {
        return productRepository.findAll().stream()
                .map(this::toDTO)
                .sorted(Comparator.comparing(ProductDTO::name))
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public ProductDTO getById(Long id) {
        return productRepository.findById(id)
                .map(this::toDTO)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + id));
    }

    @Transactional(readOnly = true)
    public List<ProductDTO> getByCategory(Long categoryId) {
        return productRepository.findByCategoryId(categoryId).stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<ProductDTO> getBySupplier(Long supplierId) {
        return productRepository.findBySupplierId(supplierId).stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    /**
     * Returns all products where current quantity is at or below the minimum stock level.
     * Uses streams + filter for the calculation.
     */
    @Transactional(readOnly = true)
    public List<ProductDTO> getLowStockProducts() {
        return productRepository.findAll().stream()
                .filter(p -> p.getMinStockLevel() != null && p.getQuantity() <= p.getMinStockLevel())
                .map(this::toDTO)
                .sorted(Comparator.comparingInt(ProductDTO::quantity))  // most critical first
                .collect(Collectors.toList());
    }

    /**
     * Full-text search on name and SKU using streams to deduplicate.
     */
    @Transactional(readOnly = true)
    public List<ProductDTO> search(String query) {
        String q = query.trim().toLowerCase();
        return productRepository.findAll().stream()
                .filter(p ->
                        (p.getName() != null && p.getName().toLowerCase().contains(q)) ||
                        (p.getSku()  != null && p.getSku().toLowerCase().contains(q))  ||
                        (p.getDescription() != null && p.getDescription().toLowerCase().contains(q))
                )
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    /**
     * Total inventory value = sum of (price × quantity) over all products.
     */
    @Transactional(readOnly = true)
    public BigDecimal getTotalInventoryValue() {
        return productRepository.findAll().stream()
                .map(p -> p.getPrice().multiply(BigDecimal.valueOf(p.getQuantity())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    // ─── Write Operations ─────────────────────────────────────────────────────

    public ProductDTO create(ProductRequest req) {
        if (req.sku() != null && !req.sku().isBlank() && productRepository.existsBySkuIgnoreCase(req.sku())) {
            throw new IllegalArgumentException("A product with SKU '" + req.sku() + "' already exists");
        }

        Category category = resolveCategory(req.categoryId());
        Supplier supplier = resolveSupplier(req.supplierId());

        Product product = Product.builder()
                .name(req.name())
                .description(req.description())
                .sku(req.sku())
                .price(req.price())
                .quantity(req.quantity())
                .minStockLevel(req.minStockLevel() != null ? req.minStockLevel() : 5)
                .category(category)
                .supplier(supplier)
                .build();

        return toDTO(productRepository.save(product));
    }

    public ProductDTO update(Long id, ProductRequest req) {
        Product existing = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + id));

        // SKU uniqueness check (only when SKU changed)
        boolean skuChanged = req.sku() != null && !req.sku().isBlank()
                && !req.sku().equalsIgnoreCase(existing.getSku());
        if (skuChanged && productRepository.existsBySkuIgnoreCase(req.sku())) {
            throw new IllegalArgumentException("A product with SKU '" + req.sku() + "' already exists");
        }

        Category category = resolveCategory(req.categoryId());
        Supplier supplier = resolveSupplier(req.supplierId());

        existing.setName(req.name());
        existing.setDescription(req.description());
        existing.setSku(req.sku());
        existing.setPrice(req.price());
        existing.setQuantity(req.quantity());
        existing.setMinStockLevel(req.minStockLevel() != null ? req.minStockLevel() : existing.getMinStockLevel());
        existing.setCategory(category);
        existing.setSupplier(supplier);

        return toDTO(productRepository.save(existing));
    }

    public void delete(Long id) {
        if (!productRepository.existsById(id)) {
            throw new ResourceNotFoundException("Product not found with id: " + id);
        }
        productRepository.deleteById(id);
    }

    // ─── Helpers ─────────────────────────────────────────────────────────────

    private Category resolveCategory(Long categoryId) {
        if (categoryId == null) return null;
        return categoryRepository.findById(categoryId)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + categoryId));
    }

    private Supplier resolveSupplier(Long supplierId) {
        if (supplierId == null) return null;
        return supplierRepository.findById(supplierId)
                .orElseThrow(() -> new ResourceNotFoundException("Supplier not found with id: " + supplierId));
    }
}
