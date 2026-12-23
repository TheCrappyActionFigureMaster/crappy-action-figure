---
title: "cg - Lambert BRDF: albedo over pi"
date: 2026-07-23T23:20:00+08:00
categories: [note]
placeholder: true
---

A perfectly diffuse surface reflects equally in all directions. To conserve energy its BRDF is the albedo divided by pi, a factor that often confuses people porting older shading code.
