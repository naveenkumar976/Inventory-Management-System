package com.inventory.app.controller;

import com.inventory.app.dto.StockTransactionDTO;
import com.inventory.app.dto.StockTransactionRequest;
import com.inventory.app.service.StockTransactionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/transactions")
@RequiredArgsConstructor
public class StockTransactionController {

    private final StockTransactionService transactionService;

    @GetMapping
    public ResponseEntity<List<StockTransactionDTO>> getAll() {
        return ResponseEntity.ok(transactionService.getAll());
    }

    @GetMapping("/product/{productId}")
    public ResponseEntity<List<StockTransactionDTO>> getByProduct(@PathVariable Long productId) {
        return ResponseEntity.ok(transactionService.getByProduct(productId));
    }

    @PostMapping
    public ResponseEntity<StockTransactionDTO> create(@Valid @RequestBody StockTransactionRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(transactionService.create(request));
    }
}
