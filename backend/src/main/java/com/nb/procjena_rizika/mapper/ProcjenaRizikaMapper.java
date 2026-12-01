package com.nb.procjena_rizika.mapper;

import com.nb.procjena_rizika.dto.response.ProcjenaRizikaResponseDto;
import com.nb.procjena_rizika.model.rizik.ProcjenaRizika;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring", uses =IndikatorOcjenaMapper.class)//koristi ovaj mapper za popunjavanje liste
public interface ProcjenaRizikaMapper {

    @Mapping(target="klijentPravnoLiceId", source = "klijentPravnoLice.id")
    @Mapping(target="klijentPravnoLiceNaziv", source = "klijentPravnoLice.naziv")
    @Mapping(target="korisnikKreatorId", source = "korisnikKreator.id")
    @Mapping(target="korisnikKreatorImeIPrezime", expression ="java(procjenaRizika.getKorisnikKreator().getIme() + \" \" + procjenaRizika.getKorisnikKreator().getPrezime())") //smor sto se mora ovako pisat ali zelim da mi u izvjestaju ko je napravio procjenu ne bude username nego pravo ime i prezime a ovo je najlakse mjesto dje sam to mogao da uradim :D
    @Mapping(target="nivoRizikaId", source = "nivoRizika.id")
    @Mapping(target="nivoRizikaNaziv", source = "nivoRizika.naziv")
    ProcjenaRizikaResponseDto toResponse(ProcjenaRizika procjenaRizika);
}
