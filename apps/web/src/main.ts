import { createApp } from 'vue';
import { createPinia } from 'pinia';
import PrimeVue from 'primevue/config';
import Aura from '@primevue/themes/aura';
import { definePreset } from '@primevue/themes';
import ToastService from 'primevue/toastservice';
import ConfirmationService from 'primevue/confirmationservice';
import 'primeicons/primeicons.css';

import App from './App.vue';
import router from './router';

const SatGreen = definePreset(Aura, {
  semantic: {
    primary: {
      50: '#E8F5E9',
      100: '#C8E6C9',
      200: '#A5D6A7',
      300: '#81C784',
      400: '#66BB6A',
      500: '#4CAF50',
      600: '#43A047',
      700: '#388E3C',
      800: '#2E7D32',
      900: '#1B5E20',
      950: '#0D3B0F',
    },
    colorScheme: {
      light: {
        primary: {
          color: '#2E7D32',
          contrastColor: '#ffffff',
          hoverColor: '#1B5E20',
          activeColor: '#145218',
        },
      },
    },
  },
});

const app = createApp(App);
app.use(createPinia());
app.use(router);
app.use(PrimeVue, {
  theme: {
    preset: SatGreen,
  },
});
app.use(ToastService);
app.use(ConfirmationService);
app.mount('#app');
