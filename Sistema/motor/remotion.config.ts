import { Config } from "@remotion/cli/config";

// Cada vídeo mora em "Meus Videos/<tema>" (na raiz do kit) (roteiro, narração, plano e o
// vídeo pronto). staticFile("<tema>/...") lê de lá.
Config.setPublicDir("../../Meus Videos");
// ANGLE é o renderizador que funciona com 3D no Windows.
Config.setChromiumOpenGlRenderer("angle");
// PNG + yuv420p: cores corretas no Instagram, TikTok e YouTube.
Config.setVideoImageFormat("png");
Config.setPixelFormat("yuv420p");
