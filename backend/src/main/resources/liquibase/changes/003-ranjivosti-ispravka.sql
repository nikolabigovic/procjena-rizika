--liquibase formatted sql
--changeset nikola:3
UPDATE ranjivost SET ocjena = 3 WHERE
    sifra_djelatnosti = '47.71';
UPDATE ranjivost SET ocjena = 3 WHERE
    sifra_djelatnosti = '66.3';
UPDATE ranjivost SET ocjena = 5 WHERE
    sifra_djelatnosti = '68.2';
UPDATE ranjivost SET ocjena = 4 WHERE
    sifra_djelatnosti = '92';