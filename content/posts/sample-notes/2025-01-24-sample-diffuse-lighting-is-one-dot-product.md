---
title: "cg - Diffuse lighting is one dot product"
date: 2025-01-24T23:10:00+08:00
categories: [note]
placeholder: true
---

With unit vectors, `max(dot(N, L), 0.0)` gives Lambert's cosine term. The clamp stops surfaces facing away from the light from going negative.
