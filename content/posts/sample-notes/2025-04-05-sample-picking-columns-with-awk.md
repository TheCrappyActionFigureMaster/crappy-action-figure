---
title: "Picking columns with awk"
date: 2025-04-05T15:10:00+08:00
categories: [note]
placeholder: true
---

`awk '{print $1}' file` prints the first whitespace-separated field of each line. `-F` sets another separator, as in `awk -F: '{print $1}' /etc/passwd`.
