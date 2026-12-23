---
title: "Schlick's approximation"
date: 2026-02-20T12:30:00+08:00
categories: [note]
placeholder: true
---

Computing exact Fresnel is costly, so shaders often use Schlick's 1994 approximation: `F0 + (1 - F0) * pow(1 - cos(theta), 5)`, where F0 is reflectance at normal incidence.
