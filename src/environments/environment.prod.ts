export const environment = {
  production: true,
  liveUpdatesChannel: 'production',
  apiOld: 'https://api.sictaxi.gov.co/api',
  apiNew: 'https://api.tubuentaxi.com/api',
  apiImg: 'https://api.sictaxi.gov.co/imagenes/conductores/',
  tarifa_minima: 8600,
  language: {
    default: 'es',
    list: ['es', 'en', 'fr'],
  },
  echo: {
    key: '3200fcbc729ef91e8c1ab8d43df2eb57',
    wsHost: 'ws.tubuentaxi.com',
    // wsPort: 443,
    // wssPort: 443,
    wsPort: 443,
    wssPort: 443,
  }
};
