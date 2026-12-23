---
title: "cg - Drawing transparent objects"
date: 2025-05-31T14:00:00+08:00
categories: [note]
placeholder: true
---

Transparent surfaces need what is behind them already drawn. The usual approach is opaque objects first, then transparent ones sorted back to front, often with depth writes turned off.
