---
title: "linux - Exit status of a command"
date: 2023-10-12T10:50:00+08:00
categories: [note]
placeholder: true
---

Every command returns a number when it finishes: 0 means success and anything else signals an error. `echo $?` prints the status of the last command.
