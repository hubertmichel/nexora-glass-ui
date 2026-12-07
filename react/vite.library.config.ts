import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';
import { bundleLicenses } from './scripts/bundle-licenses.mjs';
export default defineConfig({
 plugins:[react(),bundleLicenses()],
 build:{
  outDir:'package-dist',emptyOutDir:true,sourcemap:true,cssCodeSplit:false,
  lib:{entry:{index:resolve('src/library/index.ts'),core:resolve('src/library/core.ts'),layouts:resolve('src/library/layouts.ts'),theme:resolve('src/library/theme.ts')},formats:['es'],fileName:(_format,name)=>name+'.js',cssFileName:'styles'},
  rollupOptions:{external:id=>/^react(?:-dom)?(?:\/|$)/.test(id),output:{chunkFileNames:'chunks/[name]-[hash].js',banner:'"use client";'}},
 }
});
