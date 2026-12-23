---
title: "Cleaning up with trap"
date: 2026-01-26T15:40:00+08:00
categories: [note]
placeholder: true
---

`trap 'rm -f "$tmp"' EXIT` runs a command when the script exits, even after an error. It is a reliable way to remove temporary files.
