# The watches

Original designs, modelled in Python with Blender. One unit is 10 mm.

- `watch.py`: parts, metals, studio light and cameras
- `models.py`: Nebula 01, Aurum Skeleton and Cyphrus Titan, with their dials and straps
- `layers.py`: each part on its own transparent layer, by day and by night
- `scenes.py`: the exploded view, the heated hand, product photos and close-ups
- `pack.py`: turns `out/` into the WebP files in `src/assets/watch/`

```bash
pip install bpy numpy pillow
for g in small fronts straps; do python layers.py $g; done
for g in explode heat beauty macro; do python scenes.py $g; done
python pack.py
```

A full render takes over an hour without a graphics card. Finished files in `out/` are skipped, so
delete the ones you want to redo. `dial.ttf` is Jost, under the SIL Open Font License.
