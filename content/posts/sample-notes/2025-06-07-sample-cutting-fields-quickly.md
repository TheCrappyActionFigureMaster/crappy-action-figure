---
title: "linux - Cutting fields quickly"
date: 2025-06-07T08:00:00+08:00
categories: [note]
placeholder: true
---

`cut -d, -f2 data.csv` prints the second comma-separated column. It is simpler than awk when the delimiter is a single fixed character.
