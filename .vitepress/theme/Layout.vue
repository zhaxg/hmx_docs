<script setup lang="ts">
import DefaultTheme from 'vitepress/theme'
import { useMermaid } from './mermaid'

useMermaid()
</script>

<template>
  <DefaultTheme.Layout />
</template>
