import {BootMixin} from '@loopback/boot';
import {ApplicationConfig} from '@loopback/core';
import {RepositoryMixin} from '@loopback/repository';
import {RestApplication} from '@loopback/rest';
import {
  RestExplorerBindings,
  RestExplorerComponent,
} from '@loopback/rest-explorer';
import {ServiceMixin} from '@loopback/service-proxy';
import path from 'path';

export {ApplicationConfig};

/**
 * Application principale du Service Payment.
 * Assemble les composants LoopBack : REST, Repository, Boot, Service et
 * l'explorateur d'API (Swagger UI accessible sur /explorer).
 */
export class PaymentServiceApplication extends BootMixin(
  ServiceMixin(RepositoryMixin(RestApplication)),
) {
  constructor(options: ApplicationConfig = {}) {
    super(options);

    // Page d'accueil statique (optionnelle)
    this.static('/', path.join(__dirname, '../public'));

    // Personnalise le chemin de l'explorateur d'API REST.
    this.configure(RestExplorerBindings.COMPONENT).to({
      path: '/explorer',
    });
    this.component(RestExplorerComponent);

    this.projectRoot = __dirname;
    // Découverte automatique des controllers, repositories et datasources.
    this.bootOptions = {
      controllers: {
        dirs: ['controllers'],
        extensions: ['.controller.js'],
        nested: true,
      },
    };
  }
}
