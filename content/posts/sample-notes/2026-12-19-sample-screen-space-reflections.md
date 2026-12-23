---
title: "cg - Screen-space reflections"
date: 2026-12-19T21:20:00+08:00
categories: [note]
placeholder: true
---

SSR traces reflections through the depth buffer of the current frame. It is cheap, but cannot reflect anything off screen or hidden behind other objects, so it usually falls back to an environment map.
