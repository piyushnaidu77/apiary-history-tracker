from pymongo import MongoClient
from datetime import datetime
from dateutil import tz, parser

client = MongoClient("mongodb://localhost:27017")
db = client["Apiary"]

TEMPHUM_UUIDS = {"56:40:52": "C", "56:40:58": "B", "56:40:59": "E"} #Dictionaries to map the hives to sensor IDs
RAD_UUIDS = {"63:06:7C": "E", "63:06:7D": "B"}
MONITORS = {
    "2b9680f6b54ccc45": "B",
    "3d0d8721b29bbed2": "C",
    "c14dc33a38ef5474": "E"
}

db["readings"].drop()

db.create_collection(
    "readings",
    timeseries={
        "timeField": "timestamp",
        "metaField": "metaField",
        "granularity": "minutes"
    }
)

tz_utc = tz.UTC
ts_docs = []


# Temperature Humidity Broodminder

for doc in db["raw"].find({
    "UUID": {"$in": list(TEMPHUM_UUIDS.keys())},
    "Temperature": {"$ne": ""},
    "Humidity": {"$ne": ""},
    "UTC_TimeStamp": {"$ne": ""}
}):
    try:
        timestamp = datetime.strptime(
            doc["UTC_TimeStamp"],
            "%m/%d/%Y %I:%M %p"
        ).replace(tzinfo=tz_utc)

        ts_docs.append({
            "timestamp": timestamp,
            "metaField": {
                "uuid": doc["UUID"],
                "model": int(doc["Model"]) if doc["Model"] != "" else None,
                "record_type": doc["Record_Type"],
                "hive": TEMPHUM_UUIDS[doc["UUID"]]
            },
            "temperature": float(doc["Temperature"]),
            "humidity": float(doc["Humidity"])
        })
    except Exception:
        continue

# Radar Audio Broodminder

for doc in db["raw"].find({
    "UUID": {"$in": list(RAD_UUIDS.keys())},
    "Radar1": {"$ne": ""},
    "Audio1": {"$ne": ""},
    "UTC_TimeStamp": {"$ne": ""}
}):
    try:
        timestamp = datetime.strptime(
            doc["UTC_TimeStamp"],
            "%m/%d/%Y %I:%M %p"
        ).replace(tzinfo=tz_utc)

        ts_docs.append({
            "timestamp": timestamp,
            "metaField": {
                "uuid": doc["UUID"],
                "model": int(doc["Model"]) if doc["Model"] != "" else None,
                "record_type": doc["Record_Type"],
                "hive": RAD_UUIDS[doc["UUID"]]
            },
            "radar": float(doc["Radar1"]),
            "audio": float(doc["Audio1"])
        })
    except Exception:
        continue


# DIY Sensors

for doc in db["raw"].find({
    "monitor id": {"$in": list(MONITORS.keys())},
    "timestamp": {"$ne": ""}
}):
    try:
        ts = parser.isoparse(doc["timestamp"]).astimezone(tz.UTC)

        hive_temp_f = float(doc["hive temp"]) * 9 / 5 + 32 #Convert to Fahrenheit
        external_temp_f = float(doc["external temp"]) * 9 / 5 + 32

        ts_docs.append({
            "timestamp": ts,
            "metaField": {
                "monitor_id": doc["monitor id"],
                "hive": MONITORS[doc["monitor id"]]
            },
            "hive_temp": round(hive_temp_f, 2),
            "hive_humidity": int(doc["hive humidity"]),
            "hive_acoustics": int(doc["hive acoustics"]),
            "external_temp": round(external_temp_f, 2),
            "external_pressure": int(doc["external pressure"]),
            "battery_life": int(doc["battery life"])
        })
    except Exception:
        continue


if ts_docs:
    db["readings"].insert_many(ts_docs)

print("Transformed", db["readings"].count_documents({}), "documents")
