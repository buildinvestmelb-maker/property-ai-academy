# Deterministic QA Validation Recipes (Excel + Python Standard Library)

> **Practice Champion Principle:** Use AI to *write* transparent, repeatable code and Excel formulas—then run deterministic checks locally across 100% of schedule rows with zero hallucination risk and zero external AI API keys.

---

## 1. Copy-Paste Excel QA Formulas (Door & Room Schedule CSV)
Assuming columns: `D = leaf_width_mm`, `E = clear_opening_mm`, `F = corridor_width_mm`, `G = glazing_pct_floor`, `H = bim_type_mark`

```excel
=IF(AND(E2<>"NA", ISNUMBER(VALUE(E2)), VALUE(E2)<820), "FAIL: Clear Opening < 820mm",
 IF(AND(F2<>"NA", ISNUMBER(VALUE(F2)), VALUE(F2)<1000), "FAIL: Corridor < 1000mm",
 IF(AND(G2<>"NA", ISNUMBER(VALUE(G2)), VALUE(G2)<10), "CHECK: Glazing < 10% Floor Area",
 "OK — Verify with Building Surveyor")))
```

## 2. Auditable Python 3 CSV Validator (Zero Third-Party Dependencies)
Save as `check_door_schedule.py` and run locally with `python3 check_door_schedule.py architecture-lab2-door-room-ncc-schedule.csv`:

```python
import csv
import sys


def parse_number(raw: str):
    cleaned = (raw or "").strip()
    if not cleaned or cleaned.upper() == "NA":
        return None
    try:
        return float(cleaned)
    except ValueError:
        return "INVALID"


def audit_rows(rows):
    flags = []
    for row_num, row in enumerate(rows, start=2):
        eid = (row.get("element_id") or f"ROW-{row_num}").strip()
        clear_val = parse_number(row.get("clear_opening_mm", ""))
        corr_val = parse_number(row.get("corridor_width_mm", ""))
        glaze_val = parse_number(row.get("glazing_pct_floor", ""))

        if clear_val == "INVALID":
            flags.append((row_num, eid, "Malformed non-numeric clear_opening_mm — manual check required"))
        elif clear_val is not None:
            if clear_val <= 0:
                flags.append((row_num, eid, f"Impossible clear_opening_mm ({clear_val})"))
            elif clear_val < 820:
                flags.append((row_num, eid, f"Clear opening {clear_val:.0f}mm < 820mm benchmark"))

        if corr_val == "INVALID":
            flags.append((row_num, eid, "Malformed non-numeric corridor_width_mm"))
        elif corr_val is not None and corr_val < 1000:
            flags.append((row_num, eid, f"Corridor width {corr_val:.0f}mm < 1000mm benchmark"))

        if glaze_val == "INVALID":
            flags.append((row_num, eid, "Malformed non-numeric glazing_pct_floor"))
        elif glaze_val is not None and glaze_val < 10.0:
            flags.append((row_num, eid, f"Habitable glazing {glaze_val:.1f}% < 10.0% benchmark"))

    return flags


def run_self_tests():
    sample = [
        {"element_id": "T-FAIL-819", "clear_opening_mm": "819", "corridor_width_mm": "1050", "glazing_pct_floor": "NA"},
        {"element_id": "T-PASS-820", "clear_opening_mm": "820", "corridor_width_mm": "1000", "glazing_pct_floor": "NA"},
        {"element_id": "T-BAD-TEXT", "clear_opening_mm": "780mm", "corridor_width_mm": "NA", "glazing_pct_floor": "NA"},
        {"element_id": "T-NEG", "clear_opening_mm": "-50", "corridor_width_mm": "NA", "glazing_pct_floor": "NA"},
    ]
    results = audit_rows(sample)
    flagged_ids = {r[1] for r in results}
    assert flagged_ids == {"T-FAIL-819", "T-BAD-TEXT", "T-NEG"}, f"Unexpected flags: {flagged_ids}"
    print("Self-tests passed (4/4 edge cases verified).")


if __name__ == "__main__":
    run_self_tests()
    if len(sys.argv) > 1:
        with open(sys.argv[1], newline="", encoding="utf-8") as fh:
            for item in audit_rows(csv.DictReader(fh)):
                print(f"Row {item[0]} | {item[1]} | {item[2]}")
```

> **Compliance Notice:** Automated check scripts perform deterministic pre-screening only. Formal NCC 2025 compliance, structural engineering, and statutory certification always require qualified human sign-off.
