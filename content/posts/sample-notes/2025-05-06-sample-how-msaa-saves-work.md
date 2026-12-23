---
title: "How MSAA saves work"
date: 2025-05-06T10:30:00+08:00
categories: [note]
placeholder: true
---

Multisample anti-aliasing stores several coverage and depth samples per pixel but usually runs the pixel shader once per triangle per pixel. Edges get smoothed without shading every sample.
