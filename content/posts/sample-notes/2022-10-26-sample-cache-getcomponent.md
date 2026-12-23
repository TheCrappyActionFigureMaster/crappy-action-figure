---
title: "gd - Cache GetComponent"
date: 2022-10-26T08:30:00+08:00
categories: [note]
placeholder: true
---

Calling `GetComponent` every frame does a lookup that rarely changes. Fetch the component once in `Awake` and keep it in a field.
