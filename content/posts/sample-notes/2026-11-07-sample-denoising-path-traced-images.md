---
title: "Denoising path-traced images"
date: 2026-11-07T20:10:00+08:00
categories: [note]
placeholder: true
---

Modern denoisers take a noisy render plus clean auxiliary buffers such as albedo and normals. The extra buffers help them keep texture and edges while smoothing out the noise.
