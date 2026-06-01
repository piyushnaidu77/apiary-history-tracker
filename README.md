# Apiary Data Exploration

## Summary
- Downloaded the Broodminder and DIY data from their sources.
- Uploaded all data directly to "raw" collection to preserve original state of sensor data. (Python has been used for its ease of reading data from CSVs and my knowledge of working with logic in Python to format and clean data) 
- Cleaned and formatted values and dates to create time series objects in the "readings" collection.
- Developed a Node.js application to get data from MongoDB and display charts for analysis.

### Example objects
#### Raw Object
This is a sample from the "raw" collection.

```json
{
  "App": "BAPP",
  "Rssi": 0,
  "UUID": "56:40:58",
  "Model": 56,
  "Record_Type": "Logged_Data",
  "DownloadTimeStamp": 1745329075,
  "UTC_TimeStamp": "10/17/2024 2:17 PM",
  "Local_TimeStamp": "10/17/2024 10:17 AM",
  "Unix_Time": 1729174649,
  "Sample": 3,
  "Metric": false,
  "Battery": 100,
  "ChargeRemaining": "",
  "Temperature": 73.5,
  "Humidity": 44,
  "Scaled_Weight": "",
  "Weight_Scale_Factor": "",
  "Weight": ""
}
```

### Time Series Object
This is a sample from the "readings" collection.
```json
{
  "timestamp": "2024-10-17T13:17:00.000Z",
  "metaField": {
    "uuid": "56:40:58",
    "model": 56,
    "record_type": "Logged_Data",
    "hive": "B"
  },
  "temperature": 73.13,
  "humidity": 45
}
```

## Key Visuals

1. **Dashboard View**  
   <img width="1647" height="1008" alt="Dashboard" src="https://github.com/user-attachments/assets/84006af3-42a1-4138-9a78-6299c4d177c5" />  
   - The dashboard lets you select a date range to pull data for.  
   - **Single Metric Graph**: Select a hive (B, C, or E) to display a single metric.  
   - **Comparison Graph**: Display two metrics for a particular hive to compare values over time.  

2. **Humidity readings in Hive C over the entire recorded span**  
   <img width="1031" height="367" alt="Humidity Hive C" src="https://github.com/user-attachments/assets/4b583391-3803-41a8-94e4-86ca08c04665" />  
   - Notice the increase in humidity in the winter.  
     - This happens as the bees release water vapor during metabolism.  

3. **Drop in temperature in Hive C**  
   <img width="1033" height="376" alt="Temperature Drop Hive C" src="https://github.com/user-attachments/assets/75e26bf2-0ffa-4e2b-8dfe-0ff9e10a8e10" />  
   - Bees heat themselves by forming clusters to maintain a temperature of 48–50°F.  

4. **Sharp drop in temperature in Hive B**  
   <img width="1034" height="361" alt="Temperature Drop Hive B" src="https://github.com/user-attachments/assets/58c8310d-94cf-4add-b15d-575457e8f47a" />  
   - Could indicate that the colony has died and the hive can no longer maintain a stable, healthy temperature.  

5. **Spike in Audio and Radar readings in Hive E**  
   <img width="1036" height="425" alt="Audio and Radar Hive E" src="https://github.com/user-attachments/assets/73056e11-cca0-481f-b568-61e051b05b82" />  
   - Indicates the possibility of migration of a large number of bees.  


## Steps for runnning the Application
1) Pull the github repository with
```
git clone https://github.com/RIT-iSchool/bonus-exercise-apiary-data-piyushnaidu77.git
```

2) All data is already present in "data" subdirectory. Running the data loader to load the raw data into MongoDB using
```
python3 data_load.py
```

3) Transform the data and create the "readings" collection using
```
python3 data_transform.py
```

4) Enter into the application folder using
```
cd hive-app
```

5) Run the application
```
node server.js
```

6) The application run on port 3000 by default. In your browser and open `http://localhost:3000`.
