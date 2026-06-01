require("dotenv").config();
const express = require("express");
const { MongoClient } = require("mongodb");
const path = require("path");

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const client = new MongoClient(process.env.MONGO_URI);
let readings;

async function start() {
  await client.connect();
  readings = client.db(process.env.DB).collection(process.env.COLLECTION);
  console.log("MongoDB connected");
}
start();

/**
 * GET /api/hives
 * Returns all hives and available metrics
 */
app.get("/api/hives", async (req, res) => {
  const pipeline = [
    {
      $project: {
        hive: "$metaField.hive",
        fields: { $objectToArray: "$$ROOT" }
      }
    },
    { $unwind: "$fields" },
    {
      $match: {
        "fields.k": { $nin: ["_id", "timestamp", "metaField"] }
      }
    },
    {
      $group: {
        _id: { hive: "$hive", metric: "$fields.k" }
      }
    },
    {
      $group: {
        _id: "$_id.hive",
        metrics: { $addToSet: "$_id.metric" }
      }
    }
  ];

  const result = await readings.aggregate(pipeline).toArray();
  res.json(result);
});

/**
 * GET /api/timeseries
 * hive=B&metrics=temperature,humidity&start=&end=
 */
app.get("/api/timeseries", async (req, res) => {
  const { hive, metrics, start, end } = req.query;
  if (!hive || !metrics) {
    return res.status(400).json({ error: "hive and metrics required" });
  }

  const metricList = metrics.split(",");

  const match = { "metaField.hive": hive };

  if (start || end) {
    match.timestamp = {};
    if (start) match.timestamp.$gte = new Date(start);
    if (end) match.timestamp.$lte = new Date(end);
  }

  const projection = { _id: 0, timestamp: 1 };
  metricList.forEach(m => (projection[m] = 1));

  const data = await readings
    .find(match, { projection })
    .sort({ timestamp: 1 })
    .toArray();

  res.json(data);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on ${PORT}`));
