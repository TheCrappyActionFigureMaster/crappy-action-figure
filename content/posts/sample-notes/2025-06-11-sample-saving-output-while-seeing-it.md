---
title: "linux - Saving output while seeing it"
date: 2025-06-11T09:20:00+08:00
categories: [note]
placeholder: true
---

`tee` writes its input to a file and to the screen at once. `cmd | sudo tee /etc/file` works where `sudo cmd > /etc/file` fails, since the redirection is done by your unprivileged shell.
