---
title: "cg - Denoising path-traced images"
date: 2026-12-06T20:00:00+08:00
categories: [note]
placeholder: true
---

Modern denoisers take a noisy render plus clean auxiliary buffers such as albedo and normals. The extra buffers help them keep texture and edges while smoothing out the noise.
