---
title: "cg - Smoothstep as easing"
date: 2025-10-09T19:30:00+08:00
categories: [note]
placeholder: true
---

`smoothstep` computes `3t² - 2t³` after clamping `t` to 0..1. It starts and ends with zero slope, which makes it a cheap, smooth ease-in-out.
