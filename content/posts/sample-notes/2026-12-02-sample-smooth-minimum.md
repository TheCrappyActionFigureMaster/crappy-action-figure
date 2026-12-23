---
title: "Smooth minimum"
date: 2026-12-02T08:10:00+08:00
categories: [note]
placeholder: true
---

A smooth minimum blends two values instead of switching sharply between them. One polynomial version: h = max(k − |a − b|, 0)/k, then smin = min(a, b) − h²·k/4. Applied to SDFs, it rounds the joint where shapes meet.
