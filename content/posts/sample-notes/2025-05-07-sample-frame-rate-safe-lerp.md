---
title: "gd - Frame-rate safe lerp"
date: 2025-05-07T16:10:00+08:00
categories: [note]
placeholder: true
---

`Lerp(a, b, 0.1f)` every frame smooths faster at higher frame rates. Use `1 - Mathf.Exp(-speed * Time.deltaTime)` as the factor to make it frame-rate independent.
