// Router des commandes : pont entre les vues EJS et le Service Order (via le gateway).
const express = require('express');
const router = express.Router();
const orderApi = require('../services/orderApi');

function errorMessage(err) {
  return (
    err.response?.data?.error?.message ||
    err.message ||
    'Erreur de communication avec le Service Order (via le gateway).'
  );
}

// GET /orders — Liste des commandes
router.get('/', async (req, res, next) => {
  try {
    const orders = await orderApi.list();
    res.render('orders/index', {
      title: 'Liste des commandes',
      orders,
      success: req.query.success || null,
    });
  } catch (err) {
    next(err);
  }
});

// GET /orders/new — Formulaire de création
router.get('/new', (req, res) => {
  res.render('orders/new', {title: 'Ajouter une commande'});
});

// POST /orders — Création d'une commande
router.post('/', async (req, res) => {
  try {
    await orderApi.create(buildOrderFromForm(req.body));
    res.redirect('/orders?success=' + encodeURIComponent('Commande créée avec succès !'));
  } catch (err) {
    res.render('orders/new', {
      title: 'Ajouter une commande',
      error: errorMessage(err),
      order: req.body,
    });
  }
});

// GET /orders/:id — Détails d'une commande
router.get('/:id', async (req, res, next) => {
  try {
    const order = await orderApi.getById(req.params.id);
    res.render('orders/show', {title: 'Détails de la commande', order});
  } catch (err) {
    next(err);
  }
});

// GET /orders/:id/edit — Formulaire de modification
router.get('/:id/edit', async (req, res, next) => {
  try {
    const order = await orderApi.getById(req.params.id);
    res.render('orders/edit', {title: 'Modifier la commande', order});
  } catch (err) {
    next(err);
  }
});

// PATCH /orders/:id — Mise à jour
router.patch('/:id', async (req, res) => {
  try {
    await orderApi.update(req.params.id, buildOrderFromForm(req.body));
    res.redirect('/orders?success=' + encodeURIComponent('Commande modifiée avec succès !'));
  } catch (err) {
    res.render('orders/edit', {
      title: 'Modifier la commande',
      error: errorMessage(err),
      order: {...req.body, id: req.params.id},
    });
  }
});

// DELETE /orders/:id — Suppression
router.delete('/:id', async (req, res, next) => {
  try {
    await orderApi.remove(req.params.id);
    res.redirect('/orders?success=' + encodeURIComponent('Commande supprimée avec succès !'));
  } catch (err) {
    next(err);
  }
});

// Transforme les champs du formulaire en objet Order pour l'API.
function buildOrderFromForm(body) {
  const order = {
    customerName: body.customerName,
    status: body.status || undefined,
  };
  if (body.orderDate) {
    order.orderDate = body.orderDate;
  }
  if (body.totalAmount !== undefined && body.totalAmount !== '') {
    order.totalAmount = Number(body.totalAmount);
  }
  return order;
}

module.exports = router;
