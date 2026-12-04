package com.nb.procjena_rizika.service.rizik;


import com.nb.procjena_rizika.dto.request.IndikatorOcjenaRequestDto;
import com.nb.procjena_rizika.dto.request.ProcjenaRizikaRequestDto;
import com.nb.procjena_rizika.dto.response.IndikatorOcjenaResponseDto;
import com.nb.procjena_rizika.dto.response.ProcjenaRizikaResponseDto;
import com.nb.procjena_rizika.exception.IzmjenaNijeDozvoljenaException;
import com.nb.procjena_rizika.exception.ProvjeraVlasnistvaException;
import com.nb.procjena_rizika.mapper.IndikatorOcjenaMapper;
import com.nb.procjena_rizika.mapper.ProcjenaRizikaMapper;
import com.nb.procjena_rizika.model.klijent.KlijentPravnoLice;
import com.nb.procjena_rizika.model.korisnik.Firma;
import com.nb.procjena_rizika.model.korisnik.Korisnik;
import com.nb.procjena_rizika.model.rizik.IndikatorOcjena;
import com.nb.procjena_rizika.model.rizik.IndikatorRizika;
import com.nb.procjena_rizika.model.rizik.NivoRizika;
import com.nb.procjena_rizika.model.rizik.ProcjenaRizika;
import com.nb.procjena_rizika.repository.klijent.KlijentFizickoLiceRepository;
import com.nb.procjena_rizika.repository.klijent.KlijentPravnoLiceRepository;
import com.nb.procjena_rizika.repository.korisnik.FirmaRepository;
import com.nb.procjena_rizika.repository.korisnik.KorisnikRepository;
import com.nb.procjena_rizika.repository.rizik.*;
import com.nb.procjena_rizika.repository.sifre.SifreDjelatnostiRepository;
import com.nb.procjena_rizika.service.klijent.TrenutniKorisnikService;
import com.nb.procjena_rizika.service.logika.IzracunavanjePretnjeService;
import com.nb.procjena_rizika.service.logika.IzracunavanjeRizikaService;
import com.nb.procjena_rizika.service.logika.ProvjeraVlasnistvaService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ProcjenaRizikaService {

    private final ProcjenaRizikaRepository procjenaRizikaRepository;
    private final IzracunavanjePretnjeService izracunavanjePretnjeService;
    private  final IzracunavanjeRizikaService izracunavanjeRizikaService;
    private final KlijentPravnoLiceRepository klijentPravnoLiceRepository;
    private final ProcjenaRizikaMapper procjenaRizikaMapper;
    private final IndikatorOcjenaMapper indikatorOcjenaMapper;
    private final IndikatorRizikaRepository indikatorRizikaRepository;
    private final KorisnikRepository korisnikRepository;
    private final SifreDjelatnostiRepository sifreDjelatnostiRepository;
    private final KlijentFizickoLiceRepository klijentFizickoLiceRepository;
    private final NivoRizikaRepository nivoRizikaRepository;
    private final TrenutniKorisnikService trenutniKorisnikService;
    private final ProvjeraVlasnistvaService provjeraVlasnistvaService;
    private final RanjivostRepository ranjivostRepository;

    //create
    @Transactional//da osiguram da ce cijela biti unesena uvijek
    public ProcjenaRizikaResponseDto create(ProcjenaRizikaRequestDto procjenaRizikaRequestDto) {
        Korisnik korisnik = trenutniKorisnikService.getKorisnik();
        KlijentPravnoLice klijent = klijentPravnoLiceRepository.findById(procjenaRizikaRequestDto.getKlijentPravnoLiceId()).orElseThrow();

        if(provjeraVlasnistvaService.nadjiSvog(klijent.getFirma().getId())){
            ProcjenaRizika procjenaRizika = new ProcjenaRizika();
            procjenaRizika.setKlijentPravnoLice(klijent);
            procjenaRizika.setObrazlozenje(procjenaRizikaRequestDto.getObrazlozenje());
            procjenaRizika.setKorisnikKreator(korisnik);
            procjenaRizika.setDatumProcjene(LocalDateTime.now());
            izracunavanjeOcjena(procjenaRizika, procjenaRizikaRequestDto);



            ProcjenaRizika sacuvana = procjenaRizikaRepository.save(procjenaRizika);
            return procjenaRizikaMapper.toResponse(sacuvana);
        }
        else throw new ProvjeraVlasnistvaException("Ne mozete napraviti provjeru za klijenta koji nije u vasoj firmi!");


    }

    //read
    public ProcjenaRizikaResponseDto findById(Integer id) {
        return findByIdAndKlijentPravnoLiceFirmaId(id, trenutniKorisnikService.getFirma().getId());
    }

    public ProcjenaRizikaResponseDto findByIdAndKlijentPravnoLiceFirmaId(int id, Integer firmaId) {

            return procjenaRizikaMapper.toResponse(procjenaRizikaRepository.findByIdAndKlijentPravnoLiceFirmaId(id, firmaId).orElseThrow());

    }

    public List<ProcjenaRizikaResponseDto> findByKorisnik(Integer korisnik) {
        return procjenaRizikaRepository.findByKorisnikKreatorId(korisnik).stream().map(procjenaRizikaMapper::toResponse).toList();
    }






    public List<ProcjenaRizikaResponseDto> findByKlijentPravnoLiceIdAndKlijentPravnoLiceFirmaId(Integer klijentPravnoLiceId, Integer firmaId) {
        return procjenaRizikaRepository.findByKlijentPravnoLiceIdAndKlijentPravnoLiceFirmaIdOrderByDatumProcjeneDesc(klijentPravnoLiceId,firmaId).stream().map(procjenaRizikaMapper::toResponse).toList();
    }


    public List<ProcjenaRizikaResponseDto> findByKlijent(Integer klijentPravnoLiceId) {
        return findByKlijentPravnoLiceIdAndKlijentPravnoLiceFirmaId(klijentPravnoLiceId,trenutniKorisnikService.getFirma().getId());
    }









    public List<ProcjenaRizikaResponseDto> findByNivoRizikaId(Integer nivoRizikaId) {
        return procjenaRizikaRepository.findByNivoRizikaId(nivoRizikaId).stream().map(procjenaRizikaMapper::toResponse).toList();
    }

    public List<ProcjenaRizikaResponseDto> findPoslednje() {
        return procjenaRizikaRepository.findTop20ByKlijentPravnoLiceFirmaIdOrderByDatumProcjeneDesc(trenutniKorisnikService.getFirma().getId() ).stream().map(procjenaRizikaMapper::toResponse).toList();
    }






    private void izracunavanjeOcjena(ProcjenaRizika procjenaRizika, ProcjenaRizikaRequestDto procjenaRizikaRequestDto){//identicno kao create metoda samo bez mjenjanja datuma procjene



        for (IndikatorOcjenaRequestDto indikatorOcjenaRequestDto : procjenaRizikaRequestDto.getListaOcjena()) {
            IndikatorOcjena ocjena = indikatorOcjenaMapper.toEntity(indikatorOcjenaRequestDto);
            IndikatorRizika indikatorRizika = indikatorRizikaRepository.findById(indikatorOcjenaRequestDto.getIndikatorRizikaId()).orElseThrow(); //ovo mi je trebalo masu da ukapiram
            ocjena.setIndikatorRizika(indikatorRizika);
            ocjena.setProcjenaRizika(procjenaRizika);
            procjenaRizika.getOcjene().add(ocjena);
        }
            List<IndikatorOcjena> listaOcjena=procjenaRizika.getOcjene();

            KlijentPravnoLice klijent=procjenaRizika.getKlijentPravnoLice();
            Firma firma=klijent.getFirma();
            var sifraKlijenta= klijent.getSifraDjelatnosti();
            var sifraFirme= firma.getSifraDjelatnosti();
            var pib= procjenaRizika.getKorisnikKreator().getFirma().getPib();

            Double prijetnja=izracunavanjePretnjeService.pretnja(listaOcjena,sifraKlijenta);
            Double ranjivost=izracunavanjeRizikaService.getRanjivost(sifraFirme);
            Double posljedica=izracunavanjeRizikaService.getPosljedice(pib);


            Double ukupniRizik=izracunavanjeRizikaService.izracunavanjeUkupnogRizika(prijetnja,ranjivost,posljedica); //promjenjena logika izracunavanja ukunogrizika zbog dupliranja racunanja bez potrebe, stara verzija se moze vidjeti u starim commitovima


            procjenaRizika.setPosljedica(posljedica);
            procjenaRizika.setRanjivost(ranjivost);
            procjenaRizika.setPrijetnja(prijetnja);

            procjenaRizika.setUkupniRizik(ukupniRizik);

            NivoRizika nivoRizika=izracunavanjeRizikaService.klasifikacijaRizika(ukupniRizik);
            procjenaRizika.setAutomatskiRizik(false);

            //provjera automatskog rizika, ako je fl pel, ako ne postoji stvarni vlasnik i ako je sifra djelatnosti rizicna ili ako je checkiran automatski rizik rucno
            if(klijentFizickoLiceRepository.existsByPravnoLiceIdAndIsPelTrue(klijent.getId()) ||
                    !klijentFizickoLiceRepository.existsByPravnoLiceIdAndStatusId(klijent.getId(),1) ||
                    izracunavanjeRizikaService.daLiJeSifraRizicna(sifreDjelatnostiRepository.findBySifra(sifraKlijenta)) ||
                    Boolean.TRUE.equals(procjenaRizikaRequestDto.getAutomatskiRizik())){//ovo boleaan true je tu da bi se null vrijednost shvatala kao false
                nivoRizika=nivoRizikaRepository.findById(5).orElseThrow();
                prijetnja=5.0;
                procjenaRizika.setPrijetnja(prijetnja);
                Double ukupniRizik2=izracunavanjeRizikaService.izracunavanjeUkupnogRizika(prijetnja,ranjivost,posljedica);
                procjenaRizika.setUkupniRizik(ukupniRizik2);
                procjenaRizika.setAutomatskiRizik(true);


                //cijeli ovaj blok je open to change zato sto je bolje mozda promjeniti if petlju gore ali za sad nek ostane ovako
                if(izracunavanjeRizikaService.daLiJeSifraRizicna(sifreDjelatnostiRepository.findBySifra(sifraKlijenta))){//testiram promjenicu je posle znam da je mogu bolje napisat
                    prijetnja=ranjivostRepository.findBySifraDjelatnosti(sifraKlijenta).getOcjena();
                    procjenaRizika.setPrijetnja(prijetnja);
                    Double ukupniRizik3= izracunavanjeRizikaService.izracunavanjeUkupnogRizika(prijetnja,ranjivost,posljedica);
                    procjenaRizika.setUkupniRizik(ukupniRizik3);
                    nivoRizika=izracunavanjeRizikaService.klasifikacijaRizika(ukupniRizik3);

                    if(procjenaRizika.getObrazlozenje()==null){
                        procjenaRizika.setObrazlozenje("Sifra djelatnosti je rizicna. Prijetnja je automatski setovana na 5. ");
                    }
                    else{
                    procjenaRizika.setObrazlozenje("Sifra djelatnosti je rizicna. Prijetnja je automatski setovana na 5. "+ procjenaRizika.getObrazlozenje());
                }}
                else if(klijentFizickoLiceRepository.existsByPravnoLiceIdAndIsPelTrue(klijent.getId())) {
                    if(procjenaRizika.getObrazlozenje()==null){
                        procjenaRizika.setObrazlozenje("Fizicka lica unutar preduzeca su politicki aktivna! Prijetnja setovan automatski na 5. " );
                    }
                    else{
                        procjenaRizika.setObrazlozenje("Fizicka lica unutar preduzeca su politicki aktivna! Prijetnja setovan automatski na 5. "+ procjenaRizika.getObrazlozenje());                    }}

                else if (!klijentFizickoLiceRepository.existsByPravnoLiceIdAndStatusId(klijent.getId(),1) ){
                if(procjenaRizika.getObrazlozenje()==null){
                    procjenaRizika.setObrazlozenje("Stvarni vlasnik nije poznat! Prijetnja setovan automatski na 5. ");
                }
                else{
                    procjenaRizika.setObrazlozenje("Stvarni vlasnik nije poznat! Prijetnja setovan automatski na 5. "+ procjenaRizika.getObrazlozenje());    }


                }

            }



            procjenaRizika.setNivoRizika(nivoRizika);
            procjenaRizika.setDatumNaredneProcjene(izracunavanjeRizikaService.izracunavanjeDatumaNaredneProcjene(nivoRizika));



    }
    //update dostupan samo u prvih 7 dana od pravljenja procjene zbog eventualnih user errora.



    @Transactional
    public ProcjenaRizikaResponseDto update(Integer id, ProcjenaRizikaRequestDto procjenaRizikaRequestDto) {
        ProcjenaRizika postojeca= procjenaRizikaRepository.findById(id).orElseThrow();
        if(provjeraVlasnistvaService.nadjiSvog(postojeca.getKorisnikKreator().getFirma().getId())){

            if (LocalDateTime.now().isAfter(postojeca.getDatumProcjene().plusDays(7))) {
                throw new IzmjenaNijeDozvoljenaException("Ne mozete mjenjati procjenu 7 dana nakon sto je  napravljena!");
            }
            postojeca.setObrazlozenje(procjenaRizikaRequestDto.getObrazlozenje());

            postojeca.getOcjene().clear();

            izracunavanjeOcjena(postojeca, procjenaRizikaRequestDto);

            ProcjenaRizika sacuvana = procjenaRizikaRepository.save(postojeca);

            return procjenaRizikaMapper.toResponse(sacuvana);
        }
        else throw new ProvjeraVlasnistvaException("Nemate pravo promjeniti ovu procjenu. Ne pripada  vasoj firmi!");



    }

    public void delete(Integer id) {
        ProcjenaRizika procjenaRizika = procjenaRizikaRepository.findById(id).orElseThrow();
        if (provjeraVlasnistvaService.nadjiSvog(procjenaRizika.getKorisnikKreator().getFirma().getId())) {
            if (LocalDateTime.now().isAfter(procjenaRizika.getDatumProcjene().plusDays(7))) {
                throw new IzmjenaNijeDozvoljenaException("Ne mozete izbrisati procjenu 7 dana nakon sto je  napravljena!");
            }

            procjenaRizikaRepository.delete(procjenaRizika);
        }
        else throw new ProvjeraVlasnistvaException("Nemate pravo izbrisati procjenu. ne pripada  vasoj firmi!");


    }


}
