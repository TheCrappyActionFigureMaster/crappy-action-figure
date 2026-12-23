---
title: "cg - Bounding spheres"
date: 2024-11-26T15:30:00+08:00
categories: [note]
placeholder: true
---

A sphere around a whole mesh is a cheap stand-in for it. If a ray misses the sphere, or the sphere is outside the view, every triangle inside can be skipped.
