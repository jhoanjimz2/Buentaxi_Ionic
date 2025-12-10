export const environment = {
  production: false,
  liveUpdatesChannel: 'staging',
  apiOld: 'https://apiqa.sictaxi.gov.co/api',
  apiNew: 'http://localhost:8000/api',
  apiImg: 'https://api.sictaxi.gov.co/imagenes/conductores/',
  tarifa_minima: 8000,
  language: {
    default: 'es',
    list: ['es', 'en', 'fr'],
  },
  echo: {
    key: '3200fcbc729ef91e8c1ab8d43df2eb57',
    wsHost: 'localhost',
    wsPort: 8080,
    wssPort: 8080,
    forceTLS: false,
    transports: ['ws', 'wss'],
  }
};
