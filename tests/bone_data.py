"""Check every bone's disclosures and the 3D anchors supplied by the atlas."""
import json
from pathlib import Path


root = Path(__file__).resolve().parents[1]
bones = json.loads((root / "bones.json").read_text())
models = json.loads((root / "bone-mesh.json").read_text())
meshes = json.loads((root / "mesh.json").read_text())

assert len(bones) == len(models)
assert {bone["name"] for bone in bones} == models.keys()
locations = descriptions = 0
for bone in bones:
    name = bone["name"]
    keys, points = models[name]["keys"], models[name]["points"]
    assert keys and all(key in meshes for key in keys), name
    rows = bone["landmarks"]
    labels = {row["name"].strip() for row in rows}
    assert len(labels) == len(rows) >= 4 and "" not in labels, name
    assert all(row["description"].strip() for row in rows), name
    assert points.keys() <= labels, name
    for label, point in points.items():
        assert len(point) == 3, (name, label)
        # The renderer stores vertices at 1/16 mm and some pins at 1/10 mm.
        assert any(
            all(lo - .1 <= value <= hi + .1
                for lo, value, hi in zip(meshes[key][1], point, meshes[key][2]))
            for key in keys
        ), (name, label, point)
    locations += len(points)
    descriptions += len(rows)

print(f"{len(bones)} bones, {descriptions} landmarks, {locations} mapped pins")
