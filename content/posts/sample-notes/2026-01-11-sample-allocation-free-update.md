---
title: "Allocation-free Update"
date: 2026-01-11T16:20:00+08:00
categories: [note]
placeholder: true
---

String concatenation, LINQ and `new` collections inside `Update` create garbage every frame. The GC Alloc column in the Unity Profiler shows where it comes from.
