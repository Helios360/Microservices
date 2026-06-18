import {Entity, model, property} from '@loopback/repository';

/**
 * Modèle Book : représente un livre dans la collection MongoDB "books".
 * (Service Inventory — gestion du catalogue des livres.)
 */
@model({settings: {strict: true, mongodb: {collection: 'books'}}})
export class Book extends Entity {
  // Identifiant MongoDB (_id), généré automatiquement.
  @property({
    type: 'string',
    id: true,
    generated: true,
    mongodb: {dataType: 'ObjectID'},
  })
  id?: string;

  // Titre du livre (obligatoire).
  @property({
    type: 'string',
    required: true,
  })
  title: string;

  // Auteur du livre (obligatoire).
  @property({
    type: 'string',
    required: true,
  })
  author: string;

  // Description / résumé (facultatif).
  @property({
    type: 'string',
  })
  description?: string;

  // Prix (facultatif).
  @property({
    type: 'number',
  })
  price?: number;

  // Année de publication (facultatif).
  @property({
    type: 'number',
  })
  year?: number;

  // Quantité en stock (catalogue Inventory).
  @property({
    type: 'number',
    default: 0,
  })
  stock?: number;

  constructor(data?: Partial<Book>) {
    super(data);
  }
}

export interface BookRelations {
  // décrire les relations de navigation ici
}

export type BookWithRelations = Book & BookRelations;
