const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, 'movies.db');
let db;

async function init() {
  const SQL = await initSqlJs();
  if (fs.existsSync(dbPath)) {
    const fileBuffer = fs.readFileSync(dbPath);
    db = new SQL.Database(fileBuffer);
  } else {
    db = new SQL.Database();
    db.run(`
      CREATE TABLE movies (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        genre TEXT,
        rating REAL,
        release_year INTEGER
      )
    `);
    save();
  }
}

function save() {
  const data = db.export();
  const buffer = Buffer.from(data);
  fs.writeFileSync(dbPath, buffer);
}

function getMovies({ genre, minRating } = {}) {
  let sql = 'SELECT * FROM movies WHERE 1=1';
  const params = [];

  if (genre) {
    sql += ' AND genre = ?';
    params.push(genre);
  }
  if (minRating !== undefined && minRating !== null) {
    sql += ' AND rating >= ?';
    params.push(minRating);
  }
  sql += ' ORDER BY rating DESC LIMIT 10';

  const stmt = db.prepare(sql);
  stmt.bind(params);
  const rows = [];
  while (stmt.step()) {
    rows.push(stmt.getAsObject());
  }
  stmt.free();
  return rows;
}

function getMovieById(id) {
  const stmt = db.prepare('SELECT * FROM movies WHERE id = ?');
  stmt.bind([id]);
  const row = stmt.step() ? stmt.getAsObject() : null;
  stmt.free();
  return row;
}

function createMovie({ title, genre, rating, release_year }) {
  db.run(
    'INSERT INTO movies (title, genre, rating, release_year) VALUES (?, ?, ?, ?)',
    [title, genre ?? null, rating, release_year]
  );
  save();
  const id = db.exec('SELECT last_insert_rowid()')[0].values[0][0];
  return getMovieById(id);
}

function updateMovie(id, data) {
  const existing = getMovieById(id);
  if (!existing) return null;

  db.run(
    `UPDATE movies SET title = ?, genre = ?, rating = ?, release_year = ? WHERE id = ?`,
    [
      data.title !== undefined ? data.title : existing.title,
      data.genre !== undefined ? data.genre : existing.genre,
      data.rating !== undefined ? data.rating : existing.rating,
      data.release_year !== undefined ? data.release_year : existing.release_year,
      id
    ]
  );
  save();
  return getMovieById(id);
}

function deleteMovie(id) {
  db.run('DELETE FROM movies WHERE id = ?', [id]);
  save();
  return true;
}

module.exports = {
  init,
  getMovies,
  getMovieById,
  createMovie,
  updateMovie,
  deleteMovie
};