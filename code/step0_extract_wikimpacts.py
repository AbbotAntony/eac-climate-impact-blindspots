"""
Step 0 - Extract the East African Community (EAC) part of Wikimpacts.

You only need to run this if you download the full Wikimpacts database
(impactdb.v1.1.1.dg_filled.db, 1.5 GB). The CSVs it produces are already
in data/raw/wikimpacts/.

Wikimpacts has three levels:
  L1  Total_Summary                          one row per event (totals)
  L2  Instance_Per_Administrative_Areas_*    one row per event x country/region
  L3  Specific_Instance_Per_Administrative_* one row per event x town/place
We keep L1 and L2 for any event that touches an EAC country.

Run from the project folder:
    python code/step0_extract_wikimpacts.py path/to/impactdb.v1.1.1.dg_filled.db
"""
import sqlite3
import sys
from pathlib import Path

import pandas as pd

EAC = ["TZA", "KEN", "UGA", "RWA", "BDI", "SSD", "COD"]
IMPACTS = ["Deaths", "Injuries", "Affected", "Displaced", "Homeless",
           "Buildings_Damaged", "Damage", "Insured_Damage"]

db_path = Path(sys.argv[1]) if len(sys.argv) > 1 else Path("data/raw/impactdb.v1.1.1.dg_filled.db")
out_dir = Path("data/raw/wikimpacts")
out_dir.mkdir(parents=True, exist_ok=True)

con = sqlite3.connect(db_path)
pattern = "|".join(EAC)


def touches_eac(gid_column: pd.Series) -> pd.Series:
    # GIDs look like "[['TZA']]" or "[['TZA.12_1']]" -> a text search on the ISO code is enough
    return gid_column.fillna("").str.contains(pattern)


# --- L2: impacts per country / region -------------------------------------
event_ids = set()
l2_tables = {}
for imp in IMPACTS:
    t = pd.read_sql(f"SELECT * FROM Instance_Per_Administrative_Areas_{imp}", con)
    t = t[touches_eac(t["Administrative_Areas_GID"])].drop(columns=["Administrative_Areas_GeoJson"])
    l2_tables[imp] = t
    event_ids |= set(t["Event_ID"])

# --- L1: event totals ------------------------------------------------------
l1 = pd.read_sql("SELECT * FROM Total_Summary", con)
l1 = l1[touches_eac(l1["Administrative_Areas_GID"]) | l1["Event_ID"].isin(event_ids)]
l1 = l1.drop(columns=["Administrative_Areas_GeoJson"])
l1.to_csv(out_dir / "wikimpacts_EAC_L1_events.csv", index=False)
print(f"L1 events touching EAC: {len(l1)}")

for imp, t in l2_tables.items():
    t = t[t["Event_ID"].isin(l1["Event_ID"])]
    t.to_csv(out_dir / f"wikimpacts_EAC_L2_{imp}.csv", index=False)
    print(f"L2 {imp:<17} rows: {len(t)}")
