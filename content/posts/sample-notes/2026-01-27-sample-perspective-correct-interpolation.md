---
title: "Perspective-correct interpolation"
date: 2026-01-27T09:00:00+08:00
categories: [note]
placeholder: true
---

Values passed from the vertex shader are blended across a triangle using barycentric weights. To avoid warping under perspective, the GPU interpolates `value / w` and `1 / w` and divides them per pixel.
