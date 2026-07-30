/* ==========================================================================
   DATASET MANAGEMENT ENGINE & PRELOADED ML DATASETS
   Handles CSV Parsing, Dataset Statistics, Filtering, and Target Selection
   ========================================================================== */

const BUILTIN_DATASETS = {
  iris: {
    name: "Iris Flower Dataset",
    description: "Classic multi-class dataset containing iris petal and sepal measurements.",
    target: "Species",
    classes: ["Setosa", "Versicolor", "Virginica"],
    features: ["SepalLengthCm", "SepalWidthCm", "PetalLengthCm", "PetalWidthCm"],
    rows: [
      [5.1, 3.5, 1.4, 0.2, "Setosa"],
      [4.9, 3.0, 1.4, 0.2, "Setosa"],
      [4.7, 3.2, 1.3, 0.2, "Setosa"],
      [4.6, 3.1, 1.5, 0.2, "Setosa"],
      [5.0, 3.6, 1.4, 0.2, "Setosa"],
      [7.0, 3.2, 4.7, 1.4, "Versicolor"],
      [6.4, 3.2, 4.5, 1.5, "Versicolor"],
      [6.9, 3.1, 4.9, 1.5, "Versicolor"],
      [5.5, 2.3, 4.0, 1.3, "Versicolor"],
      [6.5, 2.8, 4.6, 1.5, "Versicolor"],
      [6.3, 3.3, 6.0, 2.5, "Virginica"],
      [5.8, 2.7, 5.1, 1.9, "Virginica"],
      [7.1, 3.0, 5.9, 2.1, "Virginica"],
      [6.3, 2.9, 5.6, 1.8, "Virginica"],
      [6.5, 3.0, 5.2, 2.0, "Virginica"],
      [5.4, 3.9, 1.7, 0.4, "Setosa"],
      [6.7, 3.1, 4.7, 1.5, "Versicolor"],
      [6.7, 3.3, 5.7, 2.5, "Virginica"],
      [5.0, 3.4, 1.5, 0.2, "Setosa"],
      [6.0, 2.9, 4.5, 1.5, "Versicolor"]
    ]
  },
  cancer: {
    name: "Breast Cancer Wisconsin",
    description: "Diagnostic dataset classifying tumors as Benign or Malignant based on cell features.",
    target: "Diagnosis",
    classes: ["Benign", "Malignant"],
    features: ["Radius_Mean", "Texture_Mean", "Perimeter_Mean", "Area_Mean"],
    rows: [
      [17.99, 10.38, 122.8, 1001.0, "Malignant"],
      [20.57, 17.77, 132.9, 1326.0, "Malignant"],
      [19.69, 21.25, 130.0, 1203.0, "Malignant"],
      [11.42, 20.38, 77.58, 386.1, "Malignant"],
      [20.29, 14.34, 135.1, 1297.0, "Malignant"],
      [13.54, 14.36, 87.46, 566.3, "Benign"],
      [13.08, 15.71, 85.63, 520.0, "Benign"],
      [9.504, 12.44, 60.34, 273.9, "Benign"],
      [15.34, 14.26, 102.5, 704.4, "Benign"],
      [13.03, 18.42, 82.61, 523.8, "Benign"],
      [14.26, 19.65, 92.20, 622.1, "Benign"],
      [18.25, 19.98, 119.6, 1040.0, "Malignant"],
      [13.71, 20.83, 90.20, 577.9, "Benign"],
      [14.68, 20.13, 94.74, 684.5, "Benign"],
      [16.13, 17.88, 107.0, 807.2, "Malignant"]
    ]
  },
  wine: {
    name: "Wine Quality Dataset",
    description: "Chemical analysis of wines cultivated in the same region in Italy across 3 cultivars.",
    target: "Cultivar",
    classes: ["Class_1", "Class_2", "Class_3"],
    features: ["Alcohol", "Malic_Acid", "Ash", "Magnesium"],
    rows: [
      [14.23, 1.71, 2.43, 127, "Class_1"],
      [13.20, 1.78, 2.14, 112, "Class_1"],
      [13.16, 2.36, 2.67, 101, "Class_1"],
      [12.37, 0.94, 1.36, 88, "Class_2"],
      [12.33, 1.10, 2.28, 101, "Class_2"],
      [12.64, 1.36, 2.02, 84, "Class_2"],
      [12.86, 1.35, 2.32, 90, "Class_2"],
      [12.88, 2.99, 2.40, 104, "Class_3"],
      [12.81, 2.31, 2.40, 98, "Class_3"],
      [12.70, 3.55, 2.36, 106, "Class_3"],
      [12.51, 1.24, 2.25, 85, "Class_2"],
      [13.05, 1.65, 2.55, 98, "Class_1"]
    ]
  },
  churn: {
    name: "Customer Churn Prediction",
    description: "Telecom customer behavior dataset identifying risk factors for subscription cancellation.",
    target: "Status",
    classes: ["Retained", "Churned"],
    features: ["Tenure_Months", "MonthlyCharges", "TotalCharges", "SupportCalls"],
    rows: [
      [1, 29.85, 29.85, 4, "Churned"],
      [34, 56.95, 1889.5, 1, "Retained"],
      [2, 53.85, 108.15, 5, "Churned"],
      [45, 42.30, 1840.75, 0, "Retained"],
      [8, 70.70, 566.0, 3, "Churned"],
      [22, 89.10, 1949.05, 1, "Retained"],
      [10, 29.75, 301.9, 2, "Retained"],
      [28, 104.80, 3046.05, 0, "Retained"],
      [62, 56.15, 3487.95, 0, "Retained"],
      [13, 49.95, 587.45, 3, "Churned"]
    ]
  }
};

class DatasetManager {
  constructor() {
    this.currentDatasetKey = 'iris';
    this.currentDataset = BUILTIN_DATASETS.iris;
  }

  loadDataset(key) {
    if (BUILTIN_DATASETS[key]) {
      this.currentDatasetKey = key;
      this.currentDataset = BUILTIN_DATASETS[key];
      return this.currentDataset;
    }
    return null;
  }

  getDatasetStats() {
    const ds = this.currentDataset;
    const numRows = ds.rows.length;
    const numCols = ds.features.length + 1;
    const missingValues = 0; // Cleaned benchmarks
    
    // Class breakdown
    const classCounts = {};
    ds.classes.forEach(c => classCounts[c] = 0);
    ds.rows.forEach(r => {
      const targetVal = r[r.length - 1];
      classCounts[targetVal] = (classCounts[targetVal] || 0) + 1;
    });

    return {
      numRows,
      numCols,
      featureCount: ds.features.length,
      targetColumn: ds.target,
      classes: ds.classes,
      classCounts,
      missingValues
    };
  }

  parseCSVString(csvText, fileName = "Custom Dataset.csv") {
    // Clean line endings
    const cleanedText = csvText.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
    const lines = cleanedText.split('\n').map(l => l.trim()).filter(l => l.length > 0);
    if (lines.length < 2) return null;

    // Detect Delimiter (, or ; or \t)
    const firstLine = lines[0];
    const commaCount = (firstLine.match(/,/g) || []).length;
    const semiCount = (firstLine.match(/;/g) || []).length;
    const tabCount = (firstLine.match(/\t/g) || []).length;

    let delimiter = ',';
    if (semiCount > commaCount && semiCount > tabCount) delimiter = ';';
    if (tabCount > commaCount && tabCount > semiCount) delimiter = '\t';

    // Helper to parse line respecting quotes
    const parseCSVLine = (line) => {
      const result = [];
      let curVal = '';
      let inQuotes = false;
      for (let i = 0; i < line.length; i++) {
        const char = line[i];
        if (char === '"' || char === "'") {
          inQuotes = !inQuotes;
        } else if (char === delimiter && !inQuotes) {
          result.push(curVal.trim().replace(/^["']|["']$/g, ''));
          curVal = '';
        } else {
          curVal += char;
        }
      }
      result.push(curVal.trim().replace(/^["']|["']$/g, ''));
      return result;
    };

    const headers = parseCSVLine(lines[0]);
    if (headers.length < 2) return null;

    const rows = [];
    for (let i = 1; i < lines.length; i++) {
      const values = parseCSVLine(lines[i]);
      if (values.length === headers.length) {
        const parsedRow = values.map((val, idx) => {
          if (idx === values.length - 1) return val; // target column kept as string label
          const num = parseFloat(val);
          return isNaN(num) ? val : num;
        });
        rows.push(parsedRow);
      }
    }

    if (rows.length === 0) return null;

    const features = headers.slice(0, -1);
    const target = headers[headers.length - 1];
    const uniqueClasses = Array.from(new Set(rows.map(r => String(r[r.length - 1]))));

    const customDataset = {
      name: fileName,
      description: `Uploaded custom CSV dataset (${rows.length} rows, ${headers.length} columns).`,
      target,
      classes: uniqueClasses,
      features,
      rows
    };

    BUILTIN_DATASETS['custom'] = customDataset;
    this.currentDatasetKey = 'custom';
    this.currentDataset = customDataset;

    return this.currentDataset;
  }
}

window.datasetManager = new DatasetManager();
