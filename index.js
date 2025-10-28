
const express = require('express');
const axios = require('axios');
const cheerio = require('cheerio');

const app = express();
const PORT = 5000;

app.get('/recherche', async (req, res) => {
  const { tononkalo, page = 1 } = req.query;

  if (!tononkalo) {
    return res.status(400).json({ 
      error: 'Le paramètre "tononkalo" est requis' 
    });
  }

  try {
    const url = `https://vetso.serasera.org/audio/lohateny/${encodeURIComponent(tononkalo)}/mpanoratra/?page=${page}`;
    const response = await axios.get(url);
    const html = response.data;
    const $ = cheerio.load(html);

    const songs = [];
    let counter = 1;

    $('table tr').each((index, element) => {
      const titre = $(element).find('td').eq(0).text().trim();
      const auteur = $(element).find('td').eq(1).text().trim();
      const mp3Link = $(element).find('td').eq(2).find('a').attr('href');

      if (titre && auteur && mp3Link) {
        songs.push({
          numero: counter++,
          titre,
          auteur,
          mp3: `https://vetso.serasera.org${mp3Link}`
        });
      }
    });

    let reponseText = songs.map(song => 
      `${song.numero}. ${song.titre} ( ${song.auteur})\n\nmp3 : "${song.mp3}"`
    ).join('\n\n');

    res.json({
      auteur: "Bruno",
      Reponse: reponseText,
      details: songs
    });

  } catch (error) {
    console.error('Erreur lors du scraping:', error.message);
    res.status(500).json({ 
      error: 'Erreur lors de la récupération des données',
      details: error.message 
    });
  }
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Serveur démarré sur le port ${PORT}`);
  console.log(`Accédez à l'API via: http://0.0.0.0:${PORT}/recherche?tononkalo=Fitiavana&page=1`);
});
