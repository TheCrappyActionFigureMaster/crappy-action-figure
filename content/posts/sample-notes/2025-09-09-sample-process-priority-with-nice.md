---
title: "linux - Process priority with nice"
date: 2025-09-09T20:40:00+08:00
categories: [note]
placeholder: true
---

`nice -n 10 make` starts a command at lower CPU priority. `renice` changes the priority of a running process; values range from -20 (highest) to 19 (lowest).
