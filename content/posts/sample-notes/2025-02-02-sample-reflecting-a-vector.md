---
title: "Reflecting a vector"
date: 2025-02-02T20:00:00+08:00
categories: [note]
placeholder: true
---

A direction d bouncing off a surface with unit normal n becomes d − 2(d·n)n. The part along the normal flips and the part along the surface stays. GLSL's reflect() computes exactly this.
