---
title: "cg - Sphere tracing"
date: 2026-10-06T16:40:00+08:00
categories: [note]
placeholder: true
---

To render a signed distance field, step along each ray by the distance the field returns: no surface can be closer than that, so the step is always safe. Stop when the distance gets tiny.
