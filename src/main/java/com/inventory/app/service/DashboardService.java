package com.inventory.app.service;

import com.inventory.app.dto.DashboardStatsDTO;
import com.inventory.app.dto.ProductDTO;
import com.inventory.app.dto.StockTransactionDTO;
import com.inventory.app.repository.CategoryRepository;
import com.inventory.app.repository.ProductRepository;
import com.inventory.app.repository.StockTransactionRepository;
import com.inventory.app.repository.SupplierRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class DashboardService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final SupplierRepository supplierRepository;
    private final StockTransactionRepository transactionRepository;
    private final ProductService productService;
    private final StockTransactionService transactionService;

    public DashboardStatsDTO getStats() {
        // Basic counts
        long totalProducts    = productRepository.count();
        long totalCategories  = categoryRepository.count();
        long totalSuppliers   = supplierRepository.count();
        long totalTransactions = transactionRepository.count();

        // Low-stock products — delegate to ProductService stream logic
        List<ProductDTO> lowStockProducts = productService.getLowStockProducts();
        long lowStockCount = lowStockProducts.size();

        // Total inventory value via stream
        BigDecimal totalInventoryValue = productService.getTotalInventoryValue();

        // Recent transactions (top 5)
        List<StockTransactionDTO> recentTransactions = transactionService.getRecent(5);

        // Return only top 5 low-stock for dashboard widget
        List<ProductDTO> lowStockWidget = lowStockProducts.stream()
                .limit(5)
                .toList();

        return new DashboardStatsDTO(
                totalProducts,
                totalCategories,
                totalSuppliers,
                lowStockCount,
                totalInventoryValue,
                totalTransactions,
                lowStockWidget,
                recentTransactions
        );
    }
}
