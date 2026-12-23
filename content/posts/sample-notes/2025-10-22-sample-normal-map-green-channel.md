---
title: "cg - Normal map green channel"
date: 2025-10-22T11:00:00+08:00
categories: [note]
placeholder: true
---

Tools disagree on which way the green channel points: OpenGL-style maps treat it as up, DirectX-style maps as down. A map with the wrong convention looks lit from below; flipping green fixes it.
