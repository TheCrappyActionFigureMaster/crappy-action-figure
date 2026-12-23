---
title: "cg - Averaging sRGB looks too dark"
date: 2024-08-28T22:30:00+08:00
categories: [note]
placeholder: true
---

Blending black and white sRGB values to 128 gives a result darker than a true 50% mix of light. Blurs, resizes and gradients done directly in sRGB tend to look muddy for this reason.
