export const environment = {
  production: true,
  liveUpdatesChannel: 'production',
  api: 'https://api.sictaxi.gov.co/api',
  apiImg: 'https://api.sictaxi.gov.co/imagenes/conductores/',
  tarifa_minima: 8000,
  language: {
    default: 'es',
    list: ['es', 'en', 'fr'],
  },
  echo: {
    key: '3200fcbc729ef91e8c1ab8d43df2eb57',
    wsHost: '127.0.0.1',
    wsPort: 8080,
    wssPort: 8080,
    forceTLS: false,
    disableStats: true,
    cluster: 'mt1',
    transports: ['ws', 'wss'],
  }
};
