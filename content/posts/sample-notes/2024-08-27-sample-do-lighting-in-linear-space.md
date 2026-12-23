---
title: "cg - Do lighting in linear space"
date: 2024-08-27T20:30:00+08:00
categories: [note]
placeholder: true
---

Light adds and scales linearly, so shading maths should run on linear values. Convert sRGB inputs to linear, light the scene, then convert back to sRGB at the very end.
