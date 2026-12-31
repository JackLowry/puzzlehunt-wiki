# Semaphore (Flag Semaphore)

**Tags:** `flags` `arms` `angles` `visual`  
**Identify by:** Stick figures or flag positions with arms at 8 possible angles (45° increments). Two "flags" (arms) per letter.

## Alphabet

Each letter is defined by the positions of the two arms (or flags). Positions are numbered as **seen by the viewer**, clockwise from straight down:

```
Position codes: 0=down, 1=down-left, 2=left, 3=up-left,
                4=up, 5=up-right, 6=right, 7=down-right

A: 0,1   B: 0,2   C: 0,3   D: 0,4   E: 0,5   F: 0,6   G: 0,7
H: 1,2   I: 1,3   K: 1,4   L: 1,5   M: 1,6   N: 1,7
O: 2,3   P: 2,4   Q: 2,5   R: 2,6   S: 2,7
T: 3,4   U: 3,5   Y: 3,6
J: 4,6   V: 4,7   W: 5,6   X: 5,7   Z: 6,7
(numerals: 4,5   cancel: 3,7)
```

The letters walk around the circle: A–G move one arm while the other stays down; H–N start from down-left; and so on. J and Z are the odd ones out. If the figures are drawn from the signaller's perspective (mirrored), pass `TRUE` as the second argument to `SEMAPHORE_DECODE`.

!!! note
    Semaphore is tricky to memorize — use the chart reference. [Wikipedia's semaphore table](https://en.wikipedia.org/wiki/Flag_semaphore) has a visual diagram.

## Tools

- [dcode.fr Semaphore](https://www.dcode.fr/semaphore-flag)
- `=SEMAPHORE_DECODE("0-1 0-2")` in the [Sheets Toolkit](../tools.md#sheets-toolkit)
