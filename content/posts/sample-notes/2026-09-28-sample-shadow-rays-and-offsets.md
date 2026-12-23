---
title: "cg - Shadow rays and offsets"
date: 2026-09-28T18:40:00+08:00
categories: [note]
placeholder: true
---

To test for shadow, cast a ray from the hit point toward the light. Starting it slightly off the surface avoids the ray hitting the same surface again because of rounding errors.
