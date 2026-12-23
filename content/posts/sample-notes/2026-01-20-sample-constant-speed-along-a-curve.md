---
title: "Constant speed along a curve"
date: 2026-01-20T12:20:00+08:00
categories: [note]
placeholder: true
---

Stepping a Bézier curve's parameter t evenly does not move evenly: points bunch up where the curve bends or slows. For constant speed, measure the curve's length along the way and step by distance instead of by t.
