---
title: "cg - Which textures are sRGB"
date: 2024-08-30T17:00:00+08:00
categories: [note]
placeholder: true
---

Colour textures such as albedo are usually stored as sRGB. Data textures such as normal maps, roughness and masks hold plain numbers and should be read as linear.
