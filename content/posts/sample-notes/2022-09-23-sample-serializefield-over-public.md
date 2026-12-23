---
title: "gd - SerializeField over public"
date: 2022-09-23T11:30:00+08:00
categories: [note]
placeholder: true
---

`[SerializeField] private float speed;` shows the field in the Inspector without making it public, so other scripts can't change it by accident.
