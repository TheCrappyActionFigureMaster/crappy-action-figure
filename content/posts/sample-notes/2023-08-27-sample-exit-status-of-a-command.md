---
title: "Exit status of a command"
date: 2023-08-27T08:50:00+08:00
categories: [note]
placeholder: true
---

Every command returns a number when it finishes: 0 means success and anything else signals an error. `echo $?` prints the status of the last command.
