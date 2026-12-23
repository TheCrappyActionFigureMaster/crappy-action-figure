---
title: "Events decouple systems"
date: 2026-01-21T21:30:00+08:00
categories: [note]
placeholder: true
---

A Health component can raise an `OnDied` event instead of knowing about the UI, score and audio. Each listener subscribes on its own.
