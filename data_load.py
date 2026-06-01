import csv
from pymongo import MongoClient

client = MongoClient("mongodb://localhost:27017")
db = client["Apiary"]

TEMFIELDS = [
    "App", "Rssi", "UUID", "Model", "Record_Type",
    "DownloadTimeStamp", "UTC_TimeStamp", "Local_TimeStamp",
    "Unix_Time", "Sample", "Metric", "Battery", "ChargeRemaining",
    "Temperature", "Humidity",
    "Scaled_Weight", "Weight_Scale_Factor", "Weight",
    "w1", "WeightLRaw", "w3", "WeightRRaw", "w2", "w4"
]

RADFIELDS = [
    "App","Rssi","UUID","Model","Record_Type","DownloadTimeStamp",
    "UTC_TimeStamp","Local_TimeStamp","Unix_Time","Sample","Metric",
    "Battery","ChargeRemaining","Temperature","Humidity","Scaled_Weight",
    "Weight_Scale_Factor","Weight","w1","WeightLRaw","w3","WeightRRaw",
    "w2","w4","Radar1","Audio1","Radar2","Audio2"
]

db["raw"].drop()

raw = []

with open("data/56_40_52_hist_2025-04-22T13_37_55.489Z.csv", newline="", encoding="utf-8") as f:
    reader = csv.reader(f)
    header = next(reader)

    for row in reader:
        row += [""] * (len(TEMFIELDS) - len(row))

        doc = dict(zip(TEMFIELDS, row))
        raw.append(doc)

with open("data/56_40_58_hist_2025-04-22T13_37_01.771Z.csv", newline="", encoding="utf-8") as f:
    reader = csv.reader(f)
    header = next(reader)

    for row in reader:
        row += [""] * (len(TEMFIELDS) - len(row))

        doc = dict(zip(TEMFIELDS, row))
        raw.append(doc)

with open("data/56_40_59_hist_2025-04-22T13_38_03.711Z.csv", newline="", encoding="utf-8") as f:
    reader = csv.reader(f)
    header = next(reader)

    for row in reader:
        row += [""] * (len(TEMFIELDS) - len(row))

        doc = dict(zip(TEMFIELDS, row))
        raw.append(doc)

with open("data/63_06_7C_hist_2025-04-22T13_38_11.725Z.csv", newline="", encoding="utf-8") as f:
    reader = csv.reader(f)
    header = next(reader)

    for row in reader:
        row += [""] * (len(RADFIELDS) - len(row))

        doc = dict(zip(RADFIELDS, row))
        raw.append(doc)

with open("data/63_06_7D_hist_2025-04-22T13_37_42.988Z.csv", newline="", encoding="utf-8") as f:
    reader = csv.reader(f)
    header = next(reader)

    for row in reader:
        row += [""] * (len(RADFIELDS) - len(row))

        doc = dict(zip(RADFIELDS, row))
        raw.append(doc)

with open("data/B.txt", newline="", encoding="utf-8") as f:
    reader = csv.DictReader(f, delimiter="|")

    for row in reader:
        raw.append(row)

with open("data/C.txt", newline="", encoding="utf-8") as f:
    reader = csv.DictReader(f, delimiter="|")

    for row in reader:
        raw.append(row)

with open("data/E.txt", newline="", encoding="utf-8") as f:
    reader = csv.DictReader(f, delimiter="|")

    for row in reader:
        raw.append(row)

if raw:
    db["raw"].insert_many(raw)

print(f"Inserted", db["raw"].count_documents({}))


