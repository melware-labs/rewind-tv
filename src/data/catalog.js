// =============================================================================
// RetroZap — Tele retro interactiva de videoclips y fandoms
// Copyright (c) 2026 Melany Martínez Pineda
// Licensed under the MIT License. See LICENSE for details.
// Built with dbv-specs-ops · https://github.com/davidbuenov/dbv-specs-ops
// =============================================================================

// Catálogo de canales y videos (REQ-02, REQ-08, REQ-16, REQ-17).
// Los IDs y las duraciones (en segundos) se obtuvieron de YouTube el 2026-12-03 y se comprobó
// con oEmbed que existen y se pueden incrustar. "year" es el año del videoclip o de la canción,
// o el de estreno de la obra o serie. Las notas se comprobaron en Wikipedia.
// Ningún dato entra aquí sin que Melany lo haya revisado (RNF-06). Detalle en docs/CATALOGO.md.

export const CATALOGO = {
  channels: [
    { numero: 1, nombre: 'Hits de los 90', tipo: 'musica', desde: 1990, hasta: 1999 },
    { numero: 2, nombre: 'Hits 2000 a 2009', tipo: 'musica', desde: 2000, hasta: 2009 },
    { numero: 3, nombre: 'Marvel', tipo: 'fandom' },
    { numero: 4, nombre: 'Stranger Things', tipo: 'fandom' },
    { numero: 5, nombre: 'Los Juegos del Hambre', tipo: 'fandom' },
    { numero: 6, nombre: 'Invincible', tipo: 'fandom' },
    { numero: 7, nombre: 'Harry Potter', tipo: 'fandom' },
    { numero: 8, nombre: 'Series de los 90 y 2000', tipo: 'fandom' },
    { numero: 9, nombre: 'Mi parrilla', tipo: 'parrilla' },
  ],
  videos: [
    { id: 'gJLIiF15wjQ', title: 'Wannabe', artist: 'Spice Girls', year: 1996, channel: 1, kind: 'videoclip', duration: 236 },
    { id: '4fndeDfaWCg', title: 'I Want It That Way', artist: 'Backstreet Boys', year: 1999, channel: 1, kind: 'videoclip', duration: 219 },
    { id: 'hTWKbfoikeg', title: 'Smells Like Teen Spirit', artist: 'Nirvana', year: 1991, channel: 1, kind: 'videoclip', duration: 278 },
    { id: 'C-u5WLJ9Yk4', title: '...Baby One More Time', artist: 'Britney Spears', year: 1998, channel: 1, kind: 'videoclip', duration: 237 },
    { id: 'CXnEgbDcITo', title: 'I\'ll Be There for You', artist: 'The Rembrandts', year: 1995, channel: 1, kind: 'videoclip', duration: 183, nota: 'Es la canción de la intro de Friends.' },
    { id: '5NPBIwQyPWE', title: 'Complicated', artist: 'Avril Lavigne', year: 2002, channel: 2, kind: 'videoclip', duration: 253 },
    { id: 'eVTXPUF4Oz4', title: 'In the End', artist: 'Linkin Park', year: 2001, channel: 2, kind: 'videoclip', duration: 218 },
    { id: 'ViwtNLUqkMY', title: 'Crazy in Love', artist: 'Beyoncé', year: 2003, channel: 2, kind: 'videoclip', duration: 237 },
    { id: 'PWgvGjAhvIw', title: 'Hey Ya!', artist: 'OutKast', year: 2003, channel: 2, kind: 'videoclip', duration: 304 },
    { id: 'Soa3gO7tL-c', title: 'Boulevard of Broken Dreams', artist: 'Green Day', year: 2004, channel: 2, kind: 'videoclip', duration: 288 },
    { id: 'HyHNuVaZJ-k', title: 'Feel Good Inc.', artist: 'Gorillaz', year: 2005, channel: 2, kind: 'videoclip', duration: 255 },
    { id: 'RRKJiM9Njr8', title: 'Welcome to the Black Parade', artist: 'My Chemical Romance', year: 2006, channel: 2, kind: 'videoclip', duration: 315 },
    { id: 'CvBfHwUxHIk', title: 'Umbrella', artist: 'Rihanna', year: 2007, channel: 2, kind: 'videoclip', duration: 254 },
    { id: 'd96cjJhvlMA', title: 'Guardians of the Galaxy: tráiler oficial', artist: 'Marvel', year: 2014, channel: 3, kind: 'trailer', duration: 151 },
    { id: 'xjDjIWPwcPU', title: 'Black Panther: tráiler oficial', artist: 'Marvel', year: 2018, channel: 3, kind: 'trailer', duration: 138 },
    { id: 'TcMBFSGVi1c', title: 'Avengers: Endgame: tráiler oficial', artist: 'Marvel', year: 2019, channel: 3, kind: 'trailer', duration: 146 },
    { id: 'BA4rSO-h9Io', title: 'Come and Get Your Love', artist: 'Redbone', year: 1974, channel: 3, kind: 'cancion', duration: 211, nota: 'Suena en Guardianes de la Galaxia (2014), de Marvel.' },
    { id: 'b9EkMc79ZSU', title: 'Stranger Things: temporada 1, tráiler oficial', artist: 'Stranger Things', year: 2016, channel: 4, kind: 'trailer', duration: 131 },
    { id: 'R1ZXOOLMJ8s', title: 'Stranger Things 2: tráiler oficial', artist: 'Stranger Things', year: 2017, channel: 4, kind: 'trailer', duration: 168 },
    { id: 'e4XvO7DItmc', title: 'Stranger Things 3: tráiler oficial', artist: 'Stranger Things', year: 2019, channel: 4, kind: 'trailer', duration: 172 },
    { id: 'mVsJXiI60a0', title: 'Stranger Things 4: tráiler oficial', artist: 'Stranger Things', year: 2022, channel: 4, kind: 'trailer', duration: 71 },
    { id: 'wp43OdtAAkM', title: 'Running Up That Hill', artist: 'Kate Bush', year: 1985, channel: 4, kind: 'cancion', duration: 296, nota: 'Suena en la temporada 4 de Stranger Things.' },
    { id: '2f1Ny74_ou0', title: 'Master of Puppets (en directo, 2009)', artist: 'Metallica', year: 1986, channel: 4, kind: 'cancion', duration: 490, nota: 'Eddie la toca en el final de la temporada 4 de Stranger Things.' },
    { id: '2WN0T-Ee3q4', title: 'The NeverEnding Story', artist: 'Limahl', year: 1984, channel: 4, kind: 'cancion', duration: 210, nota: 'Dustin y Suzie la cantan en el final de la temporada 3 de Stranger Things.' },
    { id: 'mfmrPu43DF8', title: 'Los Juegos del Hambre: tráiler oficial', artist: 'Los Juegos del Hambre', year: 2012, channel: 5, kind: 'trailer', duration: 157 },
    { id: 'MkvUNfySGQU', title: 'En llamas: tráiler oficial', artist: 'Los Juegos del Hambre', year: 2013, channel: 5, kind: 'trailer', duration: 156 },
    { id: 'C_Tsj_wTJkQ', title: 'Sinsajo, parte 1: tráiler oficial', artist: 'Los Juegos del Hambre', year: 2014, channel: 5, kind: 'trailer', duration: 107 },
    { id: 'YFEDTtKaFzU', title: 'Safe & Sound', artist: 'Taylor Swift y The Civil Wars', year: 2011, channel: 5, kind: 'cancion', duration: 240, nota: 'Es de la banda sonora de Los Juegos del Hambre.' },
    { id: '-bfAVpuko5o', title: 'Invincible: tráiler oficial', artist: 'Invincible', year: 2021, channel: 6, kind: 'trailer', duration: 155 },
    { id: 'tyqiQWxPz0c', title: 'Invincible: temporada 2, tráiler oficial', artist: 'Invincible', year: 2023, channel: 6, kind: 'trailer', duration: 130 },
    { id: 'rbHUhCcSXEM', title: 'Invincible: temporada 3, tráiler oficial', artist: 'Invincible', year: 2025, channel: 6, kind: 'trailer', duration: 143 },
    { id: 'nE11U5iBnH0', title: 'Harry Potter y la cámara secreta: tráiler oficial', artist: 'Harry Potter', year: 2002, channel: 7, kind: 'trailer', duration: 127 },
    { id: 'OgLy1LgSdjM', title: 'Harry Potter y el prisionero de Azkaban: tráiler oficial', artist: 'Harry Potter', year: 2004, channel: 7, kind: 'trailer', duration: 116 },
    { id: 'mObK5XD8udk', title: 'Harry Potter y las reliquias de la muerte, parte 2: tráiler oficial', artist: 'Harry Potter', year: 2011, channel: 7, kind: 'trailer', duration: 118 },
    { id: 'qsCZP3wdF4w', title: 'Hedwig\'s Theme (versión con orquesta)', artist: 'John Williams', year: 2001, channel: 7, kind: 'cancion', duration: 371, nota: 'Es el tema principal de las películas de Harry Potter.' },
    { id: 'GGFAlgsZkik', title: 'La niñera: intro', artist: 'La niñera', year: 1993, channel: 8, kind: 'clip', duration: 64 },
    { id: '-rT_lBrNMSY', title: 'La niñera: Fran y los consejos de su madre a las 2 a. m.', artist: 'La niñera', year: 1993, channel: 8, kind: 'clip', duration: 236 },
    { id: 's2TyVQGoCYo', title: 'Friends: intro', artist: 'Friends', year: 1994, channel: 8, kind: 'clip', duration: 55 },
    { id: 'yOZO1IrxTRw', title: 'Friends: el primer Día de Acción de Gracias', artist: 'Friends', year: 1994, channel: 8, kind: 'clip', duration: 341 },
    { id: 'O6f6Nh3Fo5k', title: 'Daria: sus frases más relatables', artist: 'Daria', year: 1997, channel: 8, kind: 'clip', duration: 541 },
    { id: 'AiuyLRXkzZs', title: 'Daria: 25 minutos más (temporada 5)', artist: 'Daria', year: 1997, channel: 8, kind: 'clip', duration: 1557 },
    { id: 'Ne2YuMZ2ZlA', title: 'Mariah Carey vs. Jim Carrey', artist: 'Celebrity Deathmatch', year: 1998, channel: 8, kind: 'clip', duration: 234 },
    { id: '3hDNXE0v8kU', title: 'Beavis vs. Butt-Head', artist: 'Celebrity Deathmatch', year: 1998, channel: 8, kind: 'clip', duration: 277 },
    { id: 'iqE3LmB184c', title: 'Paris Hilton vs. Nicole Richie', artist: 'Celebrity Deathmatch', year: 1998, channel: 8, kind: 'clip', duration: 333 },
    { id: 'KvOqg6ui2Xo', title: 'Malcolm el de en medio: la guía de crianza de Lois y Hal', artist: 'Malcolm el de en medio', year: 2000, channel: 8, kind: 'clip', duration: 188 },
    { id: 'XBamqOG92kg', title: 'Boss of Me', artist: 'They Might Be Giants', year: 2001, channel: 8, kind: 'cancion', duration: 178, nota: 'Es la canción de la intro de Malcolm el de en medio.' },
  ],
};
