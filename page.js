document.getElementById('predictionForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const submitBtn = document.getElementById('submitBtn');
    const resultContainer = document.getElementById('resultContainer');
    const predictionResult = document.getElementById('predictionResult');
    const statusMessage = document.getElementById('statusMessage');

    // 1. Capture and Type-Cast inputs (Mirroring Pydantic Types)
    const rawData = {
        age: document.getElementById('age').value,
        weight: document.getElementById('weight').value,
        water_intake: document.getElementById('water_intake').value,
        activity_level: document.getElementById('activity_level').value,
        weather: document.getElementById('weather').value
    };

    // 2. Validation Logic
    const errors = [];
    const payload = {
        age: parseInt(document.getElementById('age').value),
        weight: parseFloat(document.getElementById('weight').value),
        water_intake: parseFloat(document.getElementById('water_intake').value),
        // Captures the value from the dropdown and casts to integer
        activity_level: parseInt(document.getElementById('activity_level').value),
        weather: parseInt(document.getElementById('weather').value)
    };

    // Range and Type Validation
    if (isNaN(payload.age) || payload.age <= 0) errors.push("Age must be a positive integer.");
    if (isNaN(payload.weight) || payload.weight <= 0) errors.push("Weight must be a positive number.");
    if (isNaN(payload.water_intake) || payload.water_intake < 0) errors.push("Water intake cannot be negative.");
    // Mapping activity_level and weather to expected model ranges
    if (![0, 1, 2].includes(payload.activity_level) && payload.activity_level !== 23) {
        // Keeping '23' if that is your specific dataset's outlier/encoded value
        console.warn("Activity level outside standard range (0-2).");
    }

    if (errors.length > 0) {
        alert("Validation Error:\n" + errors.join("\n"));
        return; // Terminate before sending request
    }

    // 3. UI Feedback for Processing
    submitBtn.disabled = true;
    submitBtn.innerText = "Analyzing...";
    resultContainer.classList.remove('hidden');
    statusMessage.innerText = "Connecting to backend engine...";

    try {
        const response = await fetch('https://hydro-predict-backend.onrender.com/predict', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.detail ? JSON.stringify(errorData.detail) : 'Server Error');
        }

        const data = await response.json();
        
        predictionResult.innerText = data.prediction;
        predictionResult.style.color = data.prediction === "Hydrated" ? "#2ecc71" : "#e74c3c";
        statusMessage.innerText = "Inference completed successfully.";

    } catch (error) {
        console.error('Error:', error);
        statusMessage.innerText = "Inference failed. Verify input data types.";
    } finally {
        submitBtn.disabled = false;
        submitBtn.innerText = "Analyze Metrics";
    }
});