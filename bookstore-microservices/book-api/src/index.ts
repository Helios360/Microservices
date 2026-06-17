import {ApplicationConfig, BookApiApplication} from './application';

export * from './application';

/**
 * Point d'entrée du microservice : démarre le serveur REST LoopBack 4.
 */
export async function main(options: ApplicationConfig = {}) {
  const app = new BookApiApplication(options);
  await app.boot();
  await app.start();

  const url = app.restServer.url;
  console.log(`Server is running at ${url}`);
  console.log(`Try ${url}/ping`);
  console.log(`API Explorer (Swagger) : ${url}/explorer`);

  return app;
}

if (require.main === module) {
  // Configuration du serveur REST. Surchargée par les variables d'environnement.
  const config = {
    rest: {
      port: +(process.env.PORT ?? 3000),
      host: process.env.HOST,
      // Active le partage de ressources (CORS) pour que le front Express
      // puisse appeler l'API depuis le navigateur si nécessaire.
      cors: {
        origin: '*',
        methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
        preflightContinue: false,
        optionsSuccessStatus: 204,
        credentials: true,
      },
      gracePeriodForClose: 5000, // 5 secondes
      openApiSpec: {
        // Permet de consulter la spec OpenAPI à /openapi.json
        setServersFromRequest: true,
      },
    },
  };
  main(config).catch(err => {
    console.error('Cannot start the application.', err);
    process.exit(1);
  });
}
