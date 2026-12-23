---
title: "linux - Reading the journal"
date: 2024-02-26T22:30:00+08:00
categories: [note]
placeholder: true
---

`journalctl -u nginx` shows the logs for one unit. `-f` follows new entries as they arrive and `-b` limits output to the current boot.
