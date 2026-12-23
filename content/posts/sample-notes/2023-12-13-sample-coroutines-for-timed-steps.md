---
title: "gd - Coroutines for timed steps"
date: 2023-12-13T14:50:00+08:00
categories: [note]
placeholder: true
---

A coroutine with `yield return new WaitForSeconds(1f)` spreads work across frames without a manual timer. Deactivating the GameObject stops its coroutines.
