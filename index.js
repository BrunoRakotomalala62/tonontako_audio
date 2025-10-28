
const express = require('express');
const axios = require('axios');
const cheerio = require('cheerio');

const app = express();
const PORT = 5000;

app.use(express.json());

// Route GET /recherche
app.get('/recherche', async (req, res) => {
  try {
    const tononkalo = req.query.tononkalo || 'Fitiavana';
    const page = req.query.page || '1';
    
    // Construire l'URL avec pagination
    const url = `https://vetso.serasera.org/audio?lohateny=${encodeURIComponent(tononkalo)}&mpanoratra=&page=${page}`;
    
    // Scraper la page
    const response = await axios.get(url);
    const html = response.data;
    const $ = cheerio.load(html);
    
    const results = [];
    
    // Parser chaque élément de chanson
    $('.border.p-2.mb-3').each((index, element) => {
      const row = $(element);
      
      // Extraire le numéro et le titre
      const linkElement = row.find('.col-md-8 a').first();
      const titre = linkElement.text().trim();
      
      // Extraire l'auteur
      const auteurElement = row.find('.col-md-8 a').eq(1);
      const auteur = auteurElement.text().trim();
      
      // Extraire l'URL mp3
      const audioElement = row.find('audio');
      const mp3 = audioElement.attr('src');
      
      if (titre && auteur && mp3) {
        results.push({
          numero: index + 1,
          titre: titre,
          auteur: auteur,
          mp3: mp3
        });
      }
    });
    
    // Formatter la réponse selon le format demandé
    const reponseFormatee = results.map((item, idx) => {
      return `${idx + 1}. ${item.titre} ( ${item.auteur})\n\nmp3 : "${item.mp3}"`;
    }).join('\n\n');
    
    const jsonResponse = {
      auteur: "Bruno",
      Reponse: reponseFormatee,
      details: results
    };
    
    res.json(jsonResponse);
    
  } catch (error) {
    console.error('Erreur lors du scraping:', error.message);
    res.status(500).json({ 
      error: 'Erreur lors du scraping du site',
      message: error.message 
    });
  }
});

// Route par défaut
app.get('/', (req, res) => {
  res.json({ 
    message: 'API de scraping vetso.serasera.org',
    usage: '/recherche?tononkalo=Fitiavana&page=1'
  });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Serveur démarré sur le port ${PORT}`);
  console.log(`Accédez à l'API via: http://0.0.0.0:${PORT}/recherche?tononkalo=Fitiavana&page=1`);
});
