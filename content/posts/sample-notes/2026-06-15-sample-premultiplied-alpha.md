---
title: "cg - Premultiplied alpha"
date: 2026-06-15T09:50:00+08:00
categories: [note]
placeholder: true
---

Storing colour already multiplied by alpha makes blending and filtering behave correctly. It avoids the dark or bright fringes that appear when transparent pixels with leftover colour get blended in.
