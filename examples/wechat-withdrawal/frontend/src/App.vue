<template>
  <div id="app" class="layout">
    <header class="header">
      <h1>WeChat Withdrawal Demo (Vue 2 + Node)</h1>
      <p>模拟提现业务中的微信网页授权绑定与提现发起流程。</p>
    </header>
    <main class="content">
      <router-view />
    </main>
  </div>
</template>

<style scoped>
.layout {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  color: #1f2d3d;
  background: #f5f7fa;
  min-height: 100vh;
}
.header {
  background: #1aad19;
  color: #fff;
  padding: 18px 24px;
}
.content {
  padding: 24px;
}
</style>
