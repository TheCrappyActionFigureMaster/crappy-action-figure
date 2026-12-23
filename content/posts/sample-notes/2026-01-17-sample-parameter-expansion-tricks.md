---
title: "Parameter expansion tricks"
date: 2026-01-17T09:10:00+08:00
categories: [note]
placeholder: true
---

`${file%.txt}` strips a `.txt` suffix and `${path##*/}` keeps only the part after the last slash. `${VAR:-default}` falls back to a value when the variable is unset or empty.
