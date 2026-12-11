package com.nb.procjena_rizika.service.logika;


import com.nb.procjena_rizika.dto.response.SifraDjelatnostiResponseDto;
import com.nb.procjena_rizika.model.sifre.SifreDjelatnosti;
import com.nb.procjena_rizika.repository.sifre.SifreDjelatnostiRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class SifraDjelatnostiService {
    private final SifreDjelatnostiRepository sifreDjelatnostiRepository;

    public List<SifraDjelatnostiResponseDto> getAll(){
        List<SifreDjelatnosti> sifreDjelatnosti= sifreDjelatnostiRepository.findAll(Sort.by(Sort.Direction.ASC, "sifra"));
        List<SifraDjelatnostiResponseDto> listaSifriDto= new ArrayList<>();
        for(SifreDjelatnosti sifra : sifreDjelatnosti){
            SifraDjelatnostiResponseDto sifraDto= new SifraDjelatnostiResponseDto();
            sifraDto.setSifra(sifra.getSifra());
            sifraDto.setNaziv(sifra.getOpis());
            listaSifriDto.add(sifraDto);
        }
        return listaSifriDto;
    }
}
