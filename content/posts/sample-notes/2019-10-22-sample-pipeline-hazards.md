---
title: "cs - Pipeline hazards"
date: 2019-10-22T22:30:00+08:00
categories: [note]
placeholder: true
---

A pipeline can stall for three reasons: *structural* hazards (two stages need the same hardware), *data* hazards (an instruction needs a result not ready yet) and *control* hazards (a branch outcome is unknown). Forwarding fixes many data hazards.
