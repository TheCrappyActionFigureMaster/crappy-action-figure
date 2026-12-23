---
title: "Use CompareTag"
date: 2023-04-21T16:30:00+08:00
categories: [note]
placeholder: true
---

`other.CompareTag("Enemy")` is faster than `other.tag == "Enemy"`, because reading `.tag` allocates a new string every time.
