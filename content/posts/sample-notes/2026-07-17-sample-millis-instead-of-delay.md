---
title: "maker - millis() instead of delay()"
date: 2026-07-17T08:20:00+08:00
categories: [note]
placeholder: true
---

`delay()` stops the whole sketch, so buttons and sensors are ignored while it waits. Comparing `millis()` against a stored start time lets several timed tasks run side by side.
