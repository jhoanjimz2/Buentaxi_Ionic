export const environment = {
  production: false, // o true en el prod
  api: 'http://127.0.0.1:8000/api',
  apiImg: 'https://api.sictaxi.gov.co/imagenes/conductores/',
  tarifa_minima: 8000,
  language: {
    default: 'es',
    list: ['es', 'en', 'fr'],
  },

  // Laravel Reverb / Echo WebSocket settings
  echo: {
    key: '3200fcbc729ef91e8c1ab8d43df2eb57', // REVERB_APP_KEY
    wsHost: '127.0.0.1',                     // REVERB_HOST
    wsPort: 8080,                            // REVERB_PORT
    wssPort: 8080,
    forceTLS: false,
    disableStats: true,
    cluster: 'mt1',
    transports: ['ws', 'wss'],
  }
};
