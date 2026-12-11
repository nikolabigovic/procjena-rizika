package com.nb.procjena_rizika.controller.ostalo;

import com.nb.procjena_rizika.dto.response.SifraDjelatnostiResponseDto;
import com.nb.procjena_rizika.service.logika.SifraDjelatnostiService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/sifre-djelatnosti")
@RequiredArgsConstructor
public class SifraDjelatnostiController {

    private final SifraDjelatnostiService sifraDjelatnostiService;

    @GetMapping
    public ResponseEntity<List<SifraDjelatnostiResponseDto>> getAll(){
        return ResponseEntity.ok().body(sifraDjelatnostiService.getAll());
    }
}
