import {Entity, model, property} from '@loopback/repository';

/**
 * Modèle Payment : représente un paiement dans la collection MongoDB "payments".
 * (Service Payment — gestion des paiements.)
 */
@model({settings: {strict: true, mongodb: {collection: 'payments'}}})
export class Payment extends Entity {
  // Identifiant MongoDB (_id), généré automatiquement.
  @property({
    type: 'string',
    id: true,
    generated: true,
    mongodb: {dataType: 'ObjectID'},
  })
  id?: string;

  // Identifiant de la commande associée (obligatoire).
  @property({
    type: 'string',
    required: true,
  })
  orderId: string;

  // Montant du paiement (obligatoire).
  @property({
    type: 'number',
    required: true,
  })
  amount: number;

  // Date du paiement (format ISO). Par défaut : date de création.
  @property({
    type: 'date',
    defaultFn: 'now',
  })
  paymentDate?: string;

  // Moyen de paiement (card, paypal, transfer...).
  @property({
    type: 'string',
  })
  paymentMethod?: string;

  // Statut du paiement (pending, completed, failed, refunded...).
  @property({
    type: 'string',
    default: 'pending',
  })
  status?: string;

  constructor(data?: Partial<Payment>) {
    super(data);
  }
}

export interface PaymentRelations {
  // décrire les relations de navigation ici
}

export type PaymentWithRelations = Payment & PaymentRelations;
