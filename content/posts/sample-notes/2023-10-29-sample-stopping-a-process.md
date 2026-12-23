---
title: "linux - Stopping a process"
date: 2023-10-29T22:30:00+08:00
categories: [note]
placeholder: true
---

`kill PID` sends SIGTERM, which asks a process to exit cleanly. `kill -9 PID` sends SIGKILL, which cannot be caught, so keep it as a last resort.
