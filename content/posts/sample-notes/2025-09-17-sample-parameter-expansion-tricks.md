---
title: "linux - Parameter expansion tricks"
date: 2025-09-17T19:00:00+08:00
categories: [note]
placeholder: true
---

`${file%.txt}` strips a `.txt` suffix and `${path##*/}` keeps only the part after the last slash. `${VAR:-default}` falls back to a value when the variable is unset or empty.
