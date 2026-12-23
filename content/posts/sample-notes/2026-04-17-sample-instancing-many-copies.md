---
title: "cg - Instancing many copies"
date: 2026-04-17T09:00:00+08:00
categories: [note]
placeholder: true
---

Instancing draws the same mesh many times in one call, with a small per-instance buffer for things like position and colour. The shader reads `gl_InstanceID` to tell copies apart. Grass, trees and crowds are classic uses.
