import Vue from 'vue';
import VueRouter from 'vue-router';
import App from './App.vue';
import WithdrawPage from './views/WithdrawPage.vue';

Vue.config.productionTip = false;
Vue.use(VueRouter);

const routes = [{ path: '/', redirect: '/withdraw' }, { path: '/withdraw', component: WithdrawPage }];
const router = new VueRouter({ mode: 'hash', routes });

new Vue({
  router,
  render: (h) => h(App)
}).$mount('#app');
