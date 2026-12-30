<script setup lang="ts">
// What is on this page, with the part marked that is being read
import { onBeforeUnmount, onMounted, ref } from "vue";

const props = defineProps<{ headings: { slug: string; text: string }[] }>();
const now = ref("");
let watch: IntersectionObserver | undefined;

onMounted(() => {
  watch = new IntersectionObserver((seen) => {
    const first = seen.find((s) => s.isIntersecting);
    if (first) now.value = first.target.id;
  }, { rootMargin: "0px 0px -70% 0px" });
  for (const h of props.headings) {
    const at = document.getElementById(h.slug);
    if (at) watch.observe(at);
  }
});
onBeforeUnmount(() => watch?.disconnect());
</script>

<template>
  <aside class="menu contents" aria-label="On this page">
    <p class="menu-label">On this page</p>
    <ul class="menu-list">
      <li v-for="h in headings" :key="h.slug"><a :href="`#${h.slug}`" :class="{ 'is-active': h.slug === now }">{{ h.text }}</a></li>
    </ul>
  </aside>
</template>
