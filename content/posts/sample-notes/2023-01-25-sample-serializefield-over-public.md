---
title: "SerializeField over public"
date: 2023-01-25T12:00:00+08:00
categories: [note]
placeholder: true
---

`[SerializeField] private float speed;` shows the field in the Inspector without making it public, so other scripts can't change it by accident.
