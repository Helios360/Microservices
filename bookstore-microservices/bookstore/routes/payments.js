// Router des paiements : pont entre les vues EJS et le Service Payment (via le gateway).
const express = require('express');
const router = express.Router();
const paymentApi = require('../services/paymentApi');

function errorMessage(err) {
  return (
    err.response?.data?.error?.message ||
    err.message ||
    'Erreur de communication avec le Service Payment (via le gateway).'
  );
}

// GET /payments — Liste des paiements
router.get('/', async (req, res, next) => {
  try {
    const payments = await paymentApi.list();
    res.render('payments/index', {
      title: 'Liste des paiements',
      payments,
      success: req.query.success || null,
    });
  } catch (err) {
    next(err);
  }
});

// GET /payments/new — Formulaire de création
router.get('/new', (req, res) => {
  res.render('payments/new', {title: 'Ajouter un paiement'});
});

// POST /payments — Création d'un paiement
router.post('/', async (req, res) => {
  try {
    await paymentApi.create(buildPaymentFromForm(req.body));
    res.redirect('/payments?success=' + encodeURIComponent('Paiement créé avec succès !'));
  } catch (err) {
    res.render('payments/new', {
      title: 'Ajouter un paiement',
      error: errorMessage(err),
      payment: req.body,
    });
  }
});

// GET /payments/:id — Détails d'un paiement
router.get('/:id', async (req, res, next) => {
  try {
    const payment = await paymentApi.getById(req.params.id);
    res.render('payments/show', {title: 'Détails du paiement', payment});
  } catch (err) {
    next(err);
  }
});

// GET /payments/:id/edit — Formulaire de modification
router.get('/:id/edit', async (req, res, next) => {
  try {
    const payment = await paymentApi.getById(req.params.id);
    res.render('payments/edit', {title: 'Modifier le paiement', payment});
  } catch (err) {
    next(err);
  }
});

// PATCH /payments/:id — Mise à jour
router.patch('/:id', async (req, res) => {
  try {
    await paymentApi.update(req.params.id, buildPaymentFromForm(req.body));
    res.redirect('/payments?success=' + encodeURIComponent('Paiement modifié avec succès !'));
  } catch (err) {
    res.render('payments/edit', {
      title: 'Modifier le paiement',
      error: errorMessage(err),
      payment: {...req.body, id: req.params.id},
    });
  }
});

// DELETE /payments/:id — Suppression
router.delete('/:id', async (req, res, next) => {
  try {
    await paymentApi.remove(req.params.id);
    res.redirect('/payments?success=' + encodeURIComponent('Paiement supprimé avec succès !'));
  } catch (err) {
    next(err);
  }
});

// Transforme les champs du formulaire en objet Payment pour l'API.
function buildPaymentFromForm(body) {
  const payment = {
    orderId: body.orderId,
    paymentMethod: body.paymentMethod || undefined,
    status: body.status || undefined,
  };
  if (body.paymentDate) {
    payment.paymentDate = body.paymentDate;
  }
  if (body.amount !== undefined && body.amount !== '') {
    payment.amount = Number(body.amount);
  }
  return payment;
}

module.exports = router;
