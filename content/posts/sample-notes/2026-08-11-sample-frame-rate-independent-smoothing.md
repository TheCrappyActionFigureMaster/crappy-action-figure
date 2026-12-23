---
title: "math - Frame-rate independent smoothing"
date: 2026-08-11T14:20:00+08:00
categories: [note]
placeholder: true
---

Calling x = lerp(x, target, 0.1) once per frame converges faster at higher frame rates. Using t = 1 − exp(−k·dt), with dt the frame time, gives the same motion at any frame rate.
