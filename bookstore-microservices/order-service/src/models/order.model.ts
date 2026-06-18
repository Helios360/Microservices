import {Entity, model, property} from '@loopback/repository';

/**
 * Modèle Order : représente une commande dans la collection MongoDB "orders".
 * (Service Order — gestion des commandes.)
 */
@model({settings: {strict: true, mongodb: {collection: 'orders'}}})
export class Order extends Entity {
  // Identifiant MongoDB (_id), généré automatiquement.
  @property({
    type: 'string',
    id: true,
    generated: true,
    mongodb: {dataType: 'ObjectID'},
  })
  id?: string;

  // Nom du client (obligatoire).
  @property({
    type: 'string',
    required: true,
  })
  customerName: string;

  // Date de la commande (format ISO). Par défaut : date de création.
  @property({
    type: 'date',
    defaultFn: 'now',
  })
  orderDate?: string;

  // Montant total de la commande.
  @property({
    type: 'number',
    required: true,
  })
  totalAmount: number;

  // Statut de la commande (pending, paid, shipped, cancelled...).
  @property({
    type: 'string',
    default: 'pending',
  })
  status?: string;

  constructor(data?: Partial<Order>) {
    super(data);
  }
}

export interface OrderRelations {
  // décrire les relations de navigation ici
}

export type OrderWithRelations = Order & OrderRelations;
