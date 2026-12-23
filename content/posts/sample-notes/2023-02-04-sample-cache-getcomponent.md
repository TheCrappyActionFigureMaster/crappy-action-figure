---
title: "Cache GetComponent"
date: 2023-02-04T09:10:00+08:00
categories: [note]
placeholder: true
---

Calling `GetComponent` every frame does a lookup that rarely changes. Fetch the component once in `Awake` and keep it in a field.
