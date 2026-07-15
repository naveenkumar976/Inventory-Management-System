package com.inventory.app.config;

import com.inventory.app.entity.*;
import com.inventory.app.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final CategoryRepository categoryRepository;
    private final SupplierRepository supplierRepository;
    private final ProductRepository productRepository;
    private final StockTransactionRepository transactionRepository;

    @Override
    public void run(String... args) throws Exception {
        // Clear existing tables to ensure fresh seeded data
        transactionRepository.deleteAll();
        productRepository.deleteAll();
        categoryRepository.deleteAll();
        supplierRepository.deleteAll();

        // Seed Categories
        Category electronics = categoryRepository.save(Category.builder()
                .name("Electronics")
                .description("High-tech gadgets, devices, and computing accessories")
                .build());
        Category apparel = categoryRepository.save(Category.builder()
                .name("Apparel")
                .description("Clothing, footwear, and activewear")
                .build());
        Category office = categoryRepository.save(Category.builder()
                .name("Office Supplies")
                .description("Stationery, writing materials, and office tools")
                .build());
        Category home = categoryRepository.save(Category.builder()
                .name("Home & Kitchen")
                .description("Furniture, appliances, and home decor")
                .build());

        // Seed Suppliers
        Supplier techWorld = supplierRepository.save(Supplier.builder()
                .name("TechWorld Distributors")
                .contactPerson("Alice Smith")
                .email("contact@techworld.com")
                .phone("+91 98765 43210")
                .address("123 Silicon Valley Road, Bangalore")
                .build());
        Supplier fashionHub = supplierRepository.save(Supplier.builder()
                .name("FashionHub Industries")
                .contactPerson("Bob Jones")
                .email("sales@fashionhub.com")
                .phone("+91 87654 32109")
                .address("456 Apparel Park, Mumbai")
                .build());
        Supplier globalOffice = supplierRepository.save(Supplier.builder()
                .name("Global Office Solutions")
                .contactPerson("Charlie Brown")
                .email("info@globaloffice.com")
                .phone("+91 76543 21098")
                .address("789 Stationery Lane, Delhi")
                .build());
        Supplier comfortLiving = supplierRepository.save(Supplier.builder()
                .name("Comfort Living Ltd")
                .contactPerson("David Miller")
                .email("support@comfortliving.com")
                .phone("+91 65432 10987")
                .address("101 Furniture Blvd, Hyderabad")
                .build());

        // Seed Products
        Product p1 = productRepository.save(Product.builder()
                .name("iPhone 15 Pro")
                .description("Apple iPhone 15 Pro with 256GB storage and titanium design")
                .sku("ELEC-IP15P-001")
                .price(new BigDecimal("119999.00"))
                .quantity(8)
                .minStockLevel(5)
                .category(electronics)
                .supplier(techWorld)
                .build());
        Product p2 = productRepository.save(Product.builder()
                .name("Wireless Keyboard")
                .description("Multi-device Bluetooth wireless keyboard with backlighting")
                .sku("ELEC-WKB-002")
                .price(new BigDecimal("2499.00"))
                .quantity(2)
                .minStockLevel(5)
                .category(electronics)
                .supplier(techWorld)
                .build());
        Product p3 = productRepository.save(Product.builder()
                .name("Ergonomic Office Chair")
                .description("High-back mesh chair with lumbar support and adjustable armrests")
                .sku("HOME-CH-003")
                .price(new BigDecimal("12500.00"))
                .quantity(15)
                .minStockLevel(5)
                .category(home)
                .supplier(comfortLiving)
                .build());
        Product p4 = productRepository.save(Product.builder()
                .name("Leather Journal Notebook")
                .description("Handcrafted leather-bound journal with premium lined pages")
                .sku("OFF-LJ-004")
                .price(new BigDecimal("799.00"))
                .quantity(45)
                .minStockLevel(10)
                .category(office)
                .supplier(globalOffice)
                .build());
        Product p5 = productRepository.save(Product.builder()
                .name("Run-Fast Sneakers")
                .description("Breathable running sneakers with soft foam cushioning support")
                .sku("APP-RFS-005")
                .price(new BigDecimal("4999.00"))
                .quantity(3)
                .minStockLevel(5)
                .category(apparel)
                .supplier(fashionHub)
                .build());
        Product p6 = productRepository.save(Product.builder()
                .name("Ceramic Coffee Mug")
                .description("Minimalist matte black ceramic coffee mug, dishwasher safe")
                .sku("HOME-MUG-006")
                .price(new BigDecimal("499.00"))
                .quantity(50)
                .minStockLevel(10)
                .category(home)
                .supplier(comfortLiving)
                .build());

        // Seed Transactions to populate history
        transactionRepository.save(StockTransaction.builder()
                .product(p1)
                .transactionType(TransactionType.IN)
                .quantity(10)
                .note("Initial stock procurement from manufacturer")
                .build());
        transactionRepository.save(StockTransaction.builder()
                .product(p1)
                .transactionType(TransactionType.OUT)
                .quantity(2)
                .note("Sold 2 units to walk-in customer")
                .build());

        transactionRepository.save(StockTransaction.builder()
                .product(p2)
                .transactionType(TransactionType.IN)
                .quantity(5)
                .note("Initial stock procurement")
                .build());
        transactionRepository.save(StockTransaction.builder()
                .product(p2)
                .transactionType(TransactionType.OUT)
                .quantity(3)
                .note("Sold 3 units online")
                .build());

        transactionRepository.save(StockTransaction.builder()
                .product(p3)
                .transactionType(TransactionType.IN)
                .quantity(15)
                .note("Bulk purchase for inventory stock")
                .build());

        transactionRepository.save(StockTransaction.builder()
                .product(p4)
                .transactionType(TransactionType.IN)
                .quantity(50)
                .note("Bulk purchase of notebook journals")
                .build());
        transactionRepository.save(StockTransaction.builder()
                .product(p4)
                .transactionType(TransactionType.OUT)
                .quantity(5)
                .note("Sample batch dispatched to showroom")
                .build());

        transactionRepository.save(StockTransaction.builder()
                .product(p5)
                .transactionType(TransactionType.IN)
                .quantity(10)
                .note("New season inventory incoming")
                .build());
        transactionRepository.save(StockTransaction.builder()
                .product(p5)
                .transactionType(TransactionType.OUT)
                .quantity(7)
                .note("Sold out key sizes in promotional sale")
                .build());

        transactionRepository.save(StockTransaction.builder()
                .product(p6)
                .transactionType(TransactionType.IN)
                .quantity(50)
                .note("Stock replenishment for homeware category")
                .build());
    }
}
