---
title: "Awake vs Start"
date: 2022-10-26T08:30:00+08:00
categories: [note]
placeholder: true
---

`Awake` runs when the object loads, even if the script is disabled. `Start` runs just before the first `Update`, and only if the script is enabled. Set up your own fields in `Awake`, talk to other objects in `Start`.
