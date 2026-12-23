---
title: "linux - Picking columns with awk"
date: 2025-06-05T16:50:00+08:00
categories: [note]
placeholder: true
---

`awk '{print $1}' file` prints the first whitespace-separated field of each line. `-F` sets another separator, as in `awk -F: '{print $1}' /etc/passwd`.
