// Router des livres : fait le pont entre les vues EJS et l'API LoopBack.
// Chaque opération CRUD délègue l'appel HTTP au service bookApi.
const express = require('express');
const router = express.Router();
const bookApi = require('../services/bookApi');

// Petit utilitaire pour extraire un message d'erreur lisible
function errorMessage(err) {
  return (
    err.response?.data?.error?.message ||
    err.message ||
    'Erreur de communication avec le microservice LoopBack.'
  );
}

// GET /books — Liste des livres
router.get('/', async (req, res, next) => {
  try {
    const books = await bookApi.list();
    res.render('books/index', {
      title: 'Liste des livres',
      books,
      // message de confirmation transmis via la query string (bonus)
      success: req.query.success || null,
    });
  } catch (err) {
    next(err);
  }
});

// GET /books/new — Formulaire de création
// (placé AVANT /:id pour ne pas être capturé par la route paramétrée)
router.get('/new', (req, res) => {
  res.render('books/new', {title: 'Ajouter un livre'});
});

// POST /books — Création d'un livre (soumission du formulaire)
router.post('/', async (req, res) => {
  try {
    await bookApi.create(buildBookFromForm(req.body));
    // Bonus : redirection vers la liste avec un message de confirmation
    res.redirect('/books?success=' + encodeURIComponent('Livre créé avec succès !'));
  } catch (err) {
    // Réaffiche le formulaire avec l'erreur et les valeurs saisies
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
    const book = await bookApi.getById(req.params.id);
    res.render('books/show', {title: 'Détails du livre', book});
  } catch (err) {
    next(err);
  }
});

// GET /books/:id/edit — Formulaire de modification
router.get('/:id/edit', async (req, res, next) => {
  try {
    const book = await bookApi.getById(req.params.id);
    res.render('books/edit', {title: 'Modifier le livre', book});
  } catch (err) {
    next(err);
  }
});

// PATCH /books/:id — Mise à jour (via method-override depuis le formulaire)
router.patch('/:id', async (req, res) => {
  try {
    await bookApi.update(req.params.id, buildBookFromForm(req.body));
    res.redirect('/books?success=' + encodeURIComponent('Livre modifié avec succès !'));
  } catch (err) {
    res.render('books/edit', {
      title: 'Modifier le livre',
      error: errorMessage(err),
      book: {...req.body, id: req.params.id},
    });
  }
});

// DELETE /books/:id — Suppression (via method-override depuis le formulaire)
router.delete('/:id', async (req, res, next) => {
  try {
    await bookApi.remove(req.params.id);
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
  return book;
}

module.exports = router;
