import {PaymentServiceApplication} from './application';

/**
 * Script de migration : crée/modifie les schémas (collections) en base
 * à partir des modèles. À lancer avec `npm run migrate`.
 */
export async function migrate(args: string[]) {
  const existingSchema = args.includes('--rebuild') ? 'drop' : 'alter';
  console.log('Migrating schemas (%s existing schema)', existingSchema);

  const app = new PaymentServiceApplication();
  await app.boot();
  await app.migrateSchema({existingSchema});

  // Arrêt du processus une fois la migration terminée.
  process.exit(0);
}

migrate(process.argv).catch(err => {
  console.error('Cannot migrate database schema', err);
  process.exit(1);
});
