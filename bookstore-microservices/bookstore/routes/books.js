// Router des livres : fait le pont entre les vues EJS et le Service Inventory.
// Chaque opération CRUD délègue l'appel HTTP au service inventoryApi (via le gateway).
const express = require('express');
const router = express.Router();
const inventoryApi = require('../services/inventoryApi');

// Petit utilitaire pour extraire un message d'erreur lisible
function errorMessage(err) {
  return (
    err.response?.data?.error?.message ||
    err.message ||
    'Erreur de communication avec le Service Inventory (via le gateway).'
  );
}

// GET /books — Liste des livres
router.get('/', async (req, res, next) => {
  try {
    const books = await inventoryApi.list();
    res.render('books/index', {
      title: 'Liste des livres',
      books,
      success: req.query.success || null,
    });
  } catch (err) {
    next(err);
  }
});

// GET /books/new — Formulaire de création
router.get('/new', (req, res) => {
  res.render('books/new', {title: 'Ajouter un livre'});
});

// POST /books — Création d'un livre
router.post('/', async (req, res) => {
  try {
    await inventoryApi.create(buildBookFromForm(req.body));
    res.redirect('/books?success=' + encodeURIComponent('Livre créé avec succès !'));
  } catch (err) {
    res.render('books/new', {
      title: 'Ajouter un livre',
      error: errorMessage(err),
      book: req.body,
    });
  }
});

// GET /books/:id — Détails d'un livre
router.get('/:id', async (req, res, next) => {
  try {
    const book = await inventoryApi.getById(req.params.id);
    res.render('books/show', {title: 'Détails du livre', book});
  } catch (err) {
    next(err);
  }
});

// GET /books/:id/edit — Formulaire de modification
router.get('/:id/edit', async (req, res, next) => {
  try {
    const book = await inventoryApi.getById(req.params.id);
    res.render('books/edit', {title: 'Modifier le livre', book});
  } catch (err) {
    next(err);
  }
});

// PATCH /books/:id — Mise à jour
router.patch('/:id', async (req, res) => {
  try {
    await inventoryApi.update(req.params.id, buildBookFromForm(req.body));
    res.redirect('/books?success=' + encodeURIComponent('Livre modifié avec succès !'));
  } catch (err) {
    res.render('books/edit', {
      title: 'Modifier le livre',
      error: errorMessage(err),
      book: {...req.body, id: req.params.id},
    });
  }
});

// DELETE /books/:id — Suppression
router.delete('/:id', async (req, res, next) => {
  try {
    await inventoryApi.remove(req.params.id);
    res.redirect('/books?success=' + encodeURIComponent('Livre supprimé avec succès !'));
  } catch (err) {
    next(err);
  }
});

// Transforme les champs du formulaire en objet Book typé pour l'API.
// Les champs numériques vides sont ignorés pour ne pas envoyer de NaN.
function buildBookFromForm(body) {
  const book = {
    title: body.title,
    author: body.author,
    description: body.description || undefined,
  };
  if (body.price !== undefined && body.price !== '') {
    book.price = Number(body.price);
  }
  if (body.year !== undefined && body.year !== '') {
    book.year = Number(body.year);
  }
  if (body.stock !== undefined && body.stock !== '') {
    book.stock = Number(body.stock);
  }
  return book;
}

module.exports = router;
