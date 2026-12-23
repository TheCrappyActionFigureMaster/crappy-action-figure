---
title: "The half-edge structure"
date: 2026-06-25T20:00:00+08:00
categories: [note]
placeholder: true
---

A half-edge mesh splits each edge into two directed halves, one per adjacent face. Each half-edge knows its twin, the next half-edge and its face, making neighbour lookups fast.
