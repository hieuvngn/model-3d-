# Performance benchmark — procedural source vs optimized GLB

Generated: 2026-12-03T14:44:30.494Z

| Asset | Source build | GLB parse | Draw calls | Triangles | Heap (source → GLB) | Geometry buffers | GLB size | gzip |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| env/trash-bin | 22.6 ms | 6.27 ms | 12 → 7 | 396 | 886 → 318 KB | 37.1 → 16.2 KB | 16880 B | 6094 B |
| env/table-set | 17.54 ms | 6.25 ms | 46 → 7 | 1184 | 1084 → 319 KB | 111 → 48.6 KB | 30464 B | 12102 B |
| env/stool-stack | 19.67 ms | 5.76 ms | 30 → 4 | 768 | 940 → 240 KB | 72 → 31.5 KB | 19312 B | 9270 B |
| env/flower-pot | 20.26 ms | 8 ms | 45 → 18 | 3032 | 1052 → 477 KB | 284.3 → 25.9 KB | 27240 B | 7555 B |
| env/awning-stripe | 21.08 ms | 52 ms | 27 → 9 | 956 | 1062 → 3039 KB | 86.7 → 38.1 KB | 31052 B | 10484 B |
| **Total (5)** | **101.2 ms** | **78.3 ms** | **160 → 45** | 6336 | **5024 → 4393 KB** | **591.1 → 160.3 KB** | **124948 B** | **45505 B** |

## Notes

- Source time is procedural scene construction without a network hop; GLB time includes Meshopt decode and Three.js parse.
- Heap is a point-in-time delta after the scenario; it excludes the shared THREE module and the already-loaded model script library.
- Geometry buffers are the unique attribute + index arrays of the resulting scene. Meshopt quantizes positions/normals to 16/8-bit, which is why this number drops.
- WebP reduces transfer only. A GPU still decodes it to RGBA unless KTX2/GPU-compressed textures are used; the awning textures remain 128×128.
- Draw calls are scene mesh counts, not GPU counter values. Merging static geometry is what reduces them.