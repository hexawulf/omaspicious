"""Runs the engine in Qt's QJSEngine, the engine behind QML, and compares it with Node.js.

Needs PySide6-Essentials, for this check only. See tools/qt-check.mjs.
"""
import json
import sys
import time

from PySide6.QtCore import QCoreApplication, qVersion
from PySide6.QtQml import QJSEngine

app = QCoreApplication([])
engine = QJSEngine()
data = json.load(open(sys.argv[1], encoding="utf-8"))
failed = 0


def run(code, name):
    start = time.perf_counter()
    value = engine.evaluate(code, name)
    ms = (time.perf_counter() - start) * 1000
    if value.isError():
        print(f"ERROR {name}:{value.property('lineNumber').toInt()} {value.toString()}")
        return None, ms
    return value, ms


print("Qt", qVersion())
for program in data["programs"]:
    value, ms = run(program["code"], program["name"])
    failed += value is None
    print(f"load   {program['name']:<10} {ms:8.1f} ms {'ok' if value is not None else 'FAILED'}")
for sample in data["samples"]:
    value, ms = run(sample["code"], "sample")
    same = value is not None and value.toString() == sample["answer"]
    failed += not same
    print(f"sample {ms:8.1f} ms {'same as Node.js' if same else 'DIFFERENT'}  {sample['code'][:90]}")
for code in data.get("timings", []):
    value, _ = run(code, "timing")
    failed += value is None
    print("timing", value.toString() if value is not None else "FAILED")
sys.exit(1 if failed else 0)
