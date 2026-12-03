const express = require('express');
const path = require('path');
const moviesDb = require('./db');

async function start() {
  await moviesDb.init();

  const app = express();
  const PORT = process.env.PORT || 3000;

  app.use(express.json());
  app.use(express.static(path.join(__dirname, 'public')));

  app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
  });

  app.get('/api/movies', (req, res) => {
    const { genre, minRating } = req.query;
    let minRatingNum;

    if (minRating !== undefined) {
      minRatingNum = parseFloat(minRating);
      if (isNaN(minRatingNum) || minRatingNum < 0 || minRatingNum > 10) {
        return res.status(400).json({ error: 'minRating должен быть числом от 0 до 10' });
      }
    }

    const movies = moviesDb.getMovies({ genre, minRating: minRatingNum });
    res.json(movies);
  });

  app.post('/api/movies', (req, res) => {
    const { title, genre, rating, release_year } = req.body;

    if (!title || typeof title !== 'string' || !title.trim()) {
      return res.status(400).json({ error: 'title обязателен и не должен быть пустым' });
    }

    const ratingNum = parseFloat(rating);
    if (isNaN(ratingNum) || ratingNum < 0 || ratingNum > 10) {
      return res.status(400).json({ error: 'rating должен быть числом от 0 до 10' });
    }

    const yearNum = parseInt(release_year, 10);
    if (isNaN(yearNum)) {
      return res.status(400).json({ error: 'release_year должен быть целым числом' });
    }

    const movie = moviesDb.createMovie({
      title: title.trim(),
      genre: genre || null,
      rating: ratingNum,
      release_year: yearNum
    });

    res.status(201).json(movie);
  });

  app.put('/api/movies/:id', (req, res) => {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      return res.status(400).json({ error: 'Некорректный ID' });
    }

    const existing = moviesDb.getMovieById(id);
    if (!existing) {
      return res.status(404).json({ error: 'Фильм не найден' });
    }

    const { title, genre, rating, release_year } = req.body;
    const updates = {};

    if (title !== undefined) {
      if (typeof title !== 'string' || !title.trim()) {
        return res.status(400).json({ error: 'title не должен быть пустым' });
      }
      updates.title = title.trim();
    }
    if (genre !== undefined) updates.genre = genre;
    if (rating !== undefined) {
      const ratingNum = parseFloat(rating);
      if (isNaN(ratingNum) || ratingNum < 0 || ratingNum > 10) {
        return res.status(400).json({ error: 'rating должен быть числом от 0 до 10' });
      }
      updates.rating = ratingNum;
    }
    if (release_year !== undefined) {
      const yearNum = parseInt(release_year, 10);
      if (isNaN(yearNum)) {
        return res.status(400).json({ error: 'release_year должен быть целым числом' });
      }
      updates.release_year = yearNum;
    }

    const updated = moviesDb.updateMovie(id, updates);
    res.json(updated);
  });

  app.delete('/api/movies/:id', (req, res) => {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      return res.status(400).json({ error: 'Некорректный ID' });
    }

    const existing = moviesDb.getMovieById(id);
    if (!existing) {
      return res.status(404).json({ error: 'Фильм не найден' });
    }

    moviesDb.deleteMovie(id);
    res.status(204).send();
  });

  app.use((req, res) => {
    res.status(404).json({ error: 'Not found' });
  });

  app.listen(PORT, () => {
    console.log(`Server started on http://localhost:${PORT}`);
  });
}

start().catch(console.error);