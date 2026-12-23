---
title: "gd - Volume sliders and decibels"
date: 2025-01-01T20:20:00+08:00
categories: [note]
placeholder: true
---

Audio mixers work in decibels, but sliders feel right as 0 to 1. Convert with `Mathf.Log10(v) * 20`, and clamp `v` above zero first.
