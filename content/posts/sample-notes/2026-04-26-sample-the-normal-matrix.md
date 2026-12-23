---
title: "The normal matrix"
date: 2026-04-26T21:50:00+08:00
categories: [note]
placeholder: true
---

If a model is scaled unevenly, transforming normals with the model matrix tilts them the wrong way. Use the inverse transpose of its upper-left 3x3 instead.
