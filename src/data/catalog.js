// =============================================================================
// RetroZap — Tele retro interactiva de videoclips y fandoms
// Copyright (c) 2026 Melany Martínez Pineda
// Licensed under the MIT License. See LICENSE for details.
// Built with dbv-specs-ops · https://github.com/davidbuenov/dbv-specs-ops
// =============================================================================

// Catálogo de canales y videos (REQ-02, REQ-08).
// Los IDs se buscaron en YouTube el 2026-12-03 y se comprobó con oEmbed que existen y se
// pueden incrustar. En los canales de fandom, "year" es el año de estreno de la obra.
// Ningún dato entra aquí sin que Melany lo haya revisado (RNF-06).

export const CATALOGO = {
  channels: [
    { numero: 1, nombre: 'Hits de los 90', tipo: 'musica', desde: 1990, hasta: 1999 },
    { numero: 2, nombre: 'Hits 2000 a 2009', tipo: 'musica', desde: 2000, hasta: 2009 },
    { numero: 3, nombre: 'Marvel', tipo: 'fandom' },
    { numero: 4, nombre: 'Stranger Things', tipo: 'fandom' },
    { numero: 5, nombre: 'Los Juegos del Hambre', tipo: 'fandom' },
    { numero: 6, nombre: 'Invincible', tipo: 'fandom' },
    { numero: 7, nombre: 'Harry Potter', tipo: 'fandom' },
    { numero: 8, nombre: 'Mi parrilla', tipo: 'parrilla' },
  ],
  videos: [
    { id: 'gJLIiF15wjQ', title: 'Wannabe', artist: 'Spice Girls', year: 1996, channel: 1 },
    { id: '4fndeDfaWCg', title: 'I Want It That Way', artist: 'Backstreet Boys', year: 1999, channel: 1 },
    { id: 'hTWKbfoikeg', title: 'Smells Like Teen Spirit', artist: 'Nirvana', year: 1991, channel: 1 },
    { id: 'C-u5WLJ9Yk4', title: '...Baby One More Time', artist: 'Britney Spears', year: 1998, channel: 1 },
    { id: '5NPBIwQyPWE', title: 'Complicated', artist: 'Avril Lavigne', year: 2002, channel: 2 },
    { id: 'eVTXPUF4Oz4', title: 'In the End', artist: 'Linkin Park', year: 2001, channel: 2 },
    { id: 'ViwtNLUqkMY', title: 'Crazy in Love', artist: 'Beyoncé', year: 2003, channel: 2 },
    { id: 'PWgvGjAhvIw', title: 'Hey Ya!', artist: 'OutKast', year: 2003, channel: 2 },
    { id: 'Soa3gO7tL-c', title: 'Boulevard of Broken Dreams', artist: 'Green Day', year: 2004, channel: 2 },
    { id: 'HyHNuVaZJ-k', title: 'Feel Good Inc.', artist: 'Gorillaz', year: 2005, channel: 2 },
    { id: 'RRKJiM9Njr8', title: 'Welcome to the Black Parade', artist: 'My Chemical Romance', year: 2006, channel: 2 },
    { id: 'CvBfHwUxHIk', title: 'Umbrella', artist: 'Rihanna', year: 2007, channel: 2 },
    { id: 'd96cjJhvlMA', title: 'Guardians of the Galaxy: tráiler oficial', artist: 'Marvel', year: 2014, channel: 3 },
    { id: 'xjDjIWPwcPU', title: 'Black Panther: tráiler oficial', artist: 'Marvel', year: 2018, channel: 3 },
    { id: 'TcMBFSGVi1c', title: 'Avengers: Endgame: tráiler oficial', artist: 'Marvel', year: 2019, channel: 3 },
    { id: 'b9EkMc79ZSU', title: 'Stranger Things: temporada 1, tráiler oficial', artist: 'Stranger Things', year: 2016, channel: 4 },
    { id: 'R1ZXOOLMJ8s', title: 'Stranger Things 2: tráiler oficial', artist: 'Stranger Things', year: 2017, channel: 4 },
    { id: 'e4XvO7DItmc', title: 'Stranger Things 3: tráiler oficial', artist: 'Stranger Things', year: 2019, channel: 4 },
    { id: 'mVsJXiI60a0', title: 'Stranger Things 4: tráiler oficial', artist: 'Stranger Things', year: 2022, channel: 4 },
    { id: 'mfmrPu43DF8', title: 'Los Juegos del Hambre: tráiler oficial', artist: 'Los Juegos del Hambre', year: 2012, channel: 5 },
    { id: 'MkvUNfySGQU', title: 'En llamas: tráiler oficial', artist: 'Los Juegos del Hambre', year: 2013, channel: 5 },
    { id: 'C_Tsj_wTJkQ', title: 'Sinsajo, parte 1: tráiler oficial', artist: 'Los Juegos del Hambre', year: 2014, channel: 5 },
    { id: '-bfAVpuko5o', title: 'Invincible: tráiler oficial', artist: 'Invincible', year: 2021, channel: 6 },
    { id: 'tyqiQWxPz0c', title: 'Invincible: temporada 2, tráiler oficial', artist: 'Invincible', year: 2023, channel: 6 },
    { id: 'rbHUhCcSXEM', title: 'Invincible: temporada 3, tráiler oficial', artist: 'Invincible', year: 2025, channel: 6 },
    { id: 'nE11U5iBnH0', title: 'Harry Potter y la cámara secreta: tráiler oficial', artist: 'Harry Potter', year: 2002, channel: 7 },
    { id: 'OgLy1LgSdjM', title: 'Harry Potter y el prisionero de Azkaban: tráiler oficial', artist: 'Harry Potter', year: 2004, channel: 7 },
    { id: 'mObK5XD8udk', title: 'Harry Potter y las reliquias de la muerte, parte 2: tráiler oficial', artist: 'Harry Potter', year: 2011, channel: 7 },
  ],
};
