---
title: "linux - Cleaning up with trap"
date: 2025-10-25T12:20:00+08:00
categories: [note]
placeholder: true
---

`trap 'rm -f "$tmp"' EXIT` runs a command when the script exits, even after an error. It is a reliable way to remove temporary files.
