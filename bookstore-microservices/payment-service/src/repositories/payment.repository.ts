import {inject} from '@loopback/core';
import {DefaultCrudRepository} from '@loopback/repository';
import {MongoDataSource} from '../datasources';
import {Payment, PaymentRelations} from '../models';

/**
 * Repository du modèle Payment : fournit les opérations CRUD sur la
 * DataSource MongoDB via DefaultCrudRepository.
 */
export class PaymentRepository extends DefaultCrudRepository<
  Payment,
  typeof Payment.prototype.id,
  PaymentRelations
> {
  constructor(@inject('datasources.mongo') dataSource: MongoDataSource) {
    super(Payment, dataSource);
  }
}
