---
title: "Inverse lerp and remap"
date: 2024-10-15T17:30:00+08:00
categories: [note]
placeholder: true
---

Inverse lerp recovers t from a value: t = (v − a)/(b − a). Feeding that t into lerp with a new range remaps a value, for example from 0–255 to 0–1.
