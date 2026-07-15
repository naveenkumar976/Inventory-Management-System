package com.inventory.app.service;

import com.inventory.app.dto.StockTransactionDTO;
import com.inventory.app.dto.StockTransactionRequest;
import com.inventory.app.entity.Product;
import com.inventory.app.entity.StockTransaction;
import com.inventory.app.entity.TransactionType;
import com.inventory.app.exception.ResourceNotFoundException;
import com.inventory.app.repository.ProductRepository;
import com.inventory.app.repository.StockTransactionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class StockTransactionService {

    private final StockTransactionRepository transactionRepository;
    private final ProductRepository productRepository;

    // ─── Mapper ──────────────────────────────────────────────────────────────

    public StockTransactionDTO toDTO(StockTransaction t) {
        return new StockTransactionDTO(
                t.getId(),
                t.getProduct().getId(),
                t.getProduct().getName(),
                t.getProduct().getSku(),
                t.getTransactionType(),
                t.getQuantity(),
                t.getNote(),
                t.getCreatedAt()
        );
    }

    // ─── Read Operations ─────────────────────────────────────────────────────

    @Transactional(readOnly = true)
    public List<StockTransactionDTO> getAll() {
        return transactionRepository.findAll().stream()
                .sorted(Comparator.comparing(StockTransaction::getCreatedAt,
                        Comparator.nullsLast(Comparator.reverseOrder())))
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<StockTransactionDTO> getByProduct(Long productId) {
        if (!productRepository.existsById(productId)) {
            throw new ResourceNotFoundException("Product not found with id: " + productId);
        }
        return transactionRepository.findByProductIdOrderByCreatedAtDesc(productId).stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<StockTransactionDTO> getRecent(int limit) {
        return transactionRepository.findAll().stream()
                .sorted(Comparator.comparing(StockTransaction::getCreatedAt,
                        Comparator.nullsLast(Comparator.reverseOrder())))
                .limit(limit)
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    // ─── Write Operations ─────────────────────────────────────────────────────

    /**
     * Creates a stock transaction and automatically adjusts the product's quantity.
     * - IN  → quantity increases
     * - OUT → quantity decreases (cannot go negative)
     * - ADJUSTMENT → sets quantity directly to the given value
     */
    public StockTransactionDTO create(StockTransactionRequest req) {
        Product product = productRepository.findById(req.productId())
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + req.productId()));

        int currentQty = product.getQuantity();
        int newQty;

        switch (req.transactionType()) {
            case IN         -> newQty = currentQty + req.quantity();
            case OUT        -> {
                if (req.quantity() > currentQty) {
                    throw new IllegalArgumentException(
                            "Insufficient stock. Available: " + currentQty + ", Requested: " + req.quantity());
                }
                newQty = currentQty - req.quantity();
            }
            case ADJUSTMENT -> newQty = req.quantity();
            default         -> throw new IllegalArgumentException("Unknown transaction type: " + req.transactionType());
        }

        product.setQuantity(newQty);
        productRepository.save(product);

        StockTransaction transaction = StockTransaction.builder()
                .product(product)
                .transactionType(req.transactionType())
                .quantity(req.quantity())
                .note(req.note())
                .build();

        return toDTO(transactionRepository.save(transaction));
    }
}
