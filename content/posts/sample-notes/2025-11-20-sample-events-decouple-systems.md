---
title: "gd - Events decouple systems"
date: 2025-11-20T15:00:00+08:00
categories: [note]
placeholder: true
---

A Health component can raise an `OnDied` event instead of knowing about the UI, score and audio. Each listener subscribes on its own.
