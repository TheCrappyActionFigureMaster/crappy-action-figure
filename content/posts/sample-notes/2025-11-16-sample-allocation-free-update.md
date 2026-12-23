---
title: "gd - Allocation-free Update"
date: 2025-11-16T12:30:00+08:00
categories: [note]
placeholder: true
---

String concatenation, LINQ and `new` collections inside `Update` create garbage every frame. The GC Alloc column in the Unity Profiler shows where it comes from.
