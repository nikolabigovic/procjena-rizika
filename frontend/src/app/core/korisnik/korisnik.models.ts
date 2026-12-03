export interface Korisnik {
id: number;
ime: string;
prezime: string;
username: string;
email: string;
roleNaziv: string;
firmaId: number;
firmaNaziv: string;
}

export interface Firma{
  id: number;
  nazivFirme: string;
  sjediste: string;
  pib: string;
  sifraDjelatnosti:string;
  datumOsnivanja: string;
  telefon: string;
  email: string;
  posljedice:number;

}


