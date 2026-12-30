<script setup lang="ts">
// The bar at the top. On a phone its links are behind a button; without JavaScript they are always there (Frame.astro)
import { ref } from "vue";

defineProps<{ home: string; title: string; mascot: string; groups: { name: string; pages: { title: string; link: string; here: boolean }[] }[]; repository: string }>();
const open = ref(false);
</script>

<template>
  <nav class="navbar" aria-label="Pages">
    <div class="container">
      <div class="navbar-brand">
        <a class="navbar-item has-text-weight-bold" :href="home"><img :src="mascot" alt="" width="28" height="28" />{{ title }}</a>
        <button type="button" class="navbar-burger" :class="{ 'is-active': open }" aria-label="Menu" aria-controls="menu" :aria-expanded="open" @click="open = !open">
          <span aria-hidden="true" /><span aria-hidden="true" /><span aria-hidden="true" /><span aria-hidden="true" />
        </button>
      </div>
      <div id="menu" class="navbar-menu" :class="{ 'is-active': open }">
        <div class="navbar-end">
          <div v-for="g in groups" :key="g.name" class="navbar-item has-dropdown is-hoverable">
            <button type="button" class="navbar-link">{{ g.name }}</button>
            <div class="navbar-dropdown is-right">
              <a v-for="p in g.pages" :key="p.link" class="navbar-item" :class="{ 'is-selected': p.here }" :aria-current="p.here ? 'page' : undefined" :href="p.link">{{ p.title }}</a>
            </div>
          </div>
          <a class="navbar-item" :href="repository">GitHub</a>
        </div>
      </div>
    </div>
  </nav>
</template>
