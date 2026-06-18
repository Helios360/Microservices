import {inject} from '@loopback/core';
import {DefaultCrudRepository} from '@loopback/repository';
import {MongoDataSource} from '../datasources';
import {Order, OrderRelations} from '../models';

/**
 * Repository du modèle Order : fournit les opérations CRUD sur la
 * DataSource MongoDB via DefaultCrudRepository.
 */
export class OrderRepository extends DefaultCrudRepository<
  Order,
  typeof Order.prototype.id,
  OrderRelations
> {
  constructor(@inject('datasources.mongo') dataSource: MongoDataSource) {
    super(Order, dataSource);
  }
}
