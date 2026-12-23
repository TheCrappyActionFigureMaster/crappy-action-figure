---
title: "cg - Floyd–Steinberg dithering"
date: 2025-10-16T23:30:00+08:00
categories: [note]
placeholder: true
---

Error diffusion quantizes a pixel and pushes the rounding error onto neighbours not yet processed. Floyd–Steinberg, published in 1976, spreads it with weights 7/16, 3/16, 5/16 and 1/16.
