// Import React and the useState hook for component state
import React, { useState } from "react"
// Import axios for HTTP requests
import axios from "axios"
// Import Link for navigation within the app
import { Link } from "react-router-dom"
// Import SweetAlert2 for friendly alert popups
import Swal from "sweetalert2"

// Default exported functional component named Predict
export default function Predict() {
    // State `form` holds all input values; initialize as empty strings
    const [form, setForm] = useState({
        // Number of pregnancies (string while typing)
        Pregnancies: "",
        // Blood glucose level
        Glucose: "",
        // Blood pressure value
        BloodPressure: "",
        // Skin thickness measurement
        SkinThickness: "",
        // Insulin level
        Insulin: "",
        // Body Mass Index
        BMI: "",
        // Diabetes pedigree function value
        DiabetesPedigreeFunction: "",
        // Age of the patient
        Age: "",
    })

    // Loading state to disable form while request runs
    const [loading, setLoading] = useState(false)
    // Result state will hold API response (prediction + probabilities)
    const [result, setResult] = useState(null)

    // Handler for input changes; update corresponding form field
    const handleChange = (e) => {
        const { name, value } = e.target
        // Merge previous form state with updated field
        setForm((prev) => ({ ...prev, [name]: value }))
    }

    // Basic validation: ensure every field is filled and numeric
    const validate = () => {
        // Loop through each key in the form state
        for (const key of Object.keys(form)) {
            // If empty string or not a number, show warning and fail
            if (form[key] === "" || isNaN(Number(form[key]))) {
                Swal.fire("Validasi", `Field ${key} harus diisi dengan angka.`, "warning")
                return false
            }
        }
        // All fields passed basic checks
        return true
    }

    // Submit handler: send data to Flask `/predict` endpoint
    const handleSubmit = async (e) => {
        // Prevent default form submit behaviour
        e.preventDefault()
        // Run validation and stop if it fails
        if (!validate()) return
        // Show loading state
        setLoading(true)
        // Clear previous result
        setResult(null)

        try {
            // Build payload converting strings to Numbers
            const payload = {
                Pregnancies: Number(form.Pregnancies),
                Glucose: Number(form.Glucose),
                BloodPressure: Number(form.BloodPressure),
                SkinThickness: Number(form.SkinThickness),
                Insulin: Number(form.Insulin),
                BMI: Number(form.BMI),
                DiabetesPedigreeFunction: Number(form.DiabetesPedigreeFunction),
                Age: Number(form.Age),
            }

            // Base URL for the Flask API (change if needed)
            const url = "http://127.0.0.1:5000/predict"

            // Send POST request and wait for response
            const res = await axios.post(url, payload)
            // Extract response data
            const data = res.data
            // Save result into state for rendering
            setResult(data)

            // Show a SweetAlert popup with the prediction and probabilities
            Swal.fire({
                title: "Hasil Prediksi",
                html: `<p>${data.prediction}</p>\n                             <p><strong>Positive:</strong> ${data.probabilities?.positive || "-"}</p>\n                             <p><strong>Negative:</strong> ${data.probabilities?.negative || "-"}</p>`,
                icon: "info",
            })
        } catch (error) {
            // Log error to console for debugging
            console.error(error)
            // Try to extract a meaningful message from the response
            const msg = error?.response?.data?.error || error.message || "Terjadi kesalahan"
            // Show error popup
            Swal.fire("Error", msg, "error")
        } finally {
            // Always clear loading state when finished
            setLoading(false)
        }
    }

    // Render the form and result card
    return (
        <div className="container mt-3">
            {/* Header with title and back button */}
            <div className="d-flex justify-content-between align-items-center mb-3">
                {/* Page title */}
                <h2>Diabetes Prediction</h2>
                {/* Link back to home */}
                <Link to="/" className="btn btn-secondary btn-sm">
                    {/* Button text */}
                    Back
                </Link>
            </div>

            {/* Form: onSubmit triggers handleSubmit */}
            <form onSubmit={handleSubmit} className="row g-3">
                {/* Pregnancies input */}
                <div className="col-md-3">
                    <label className="form-label">Pregnancies</label>
                    <input name="Pregnancies" value={form.Pregnancies} onChange={handleChange} type="number" className="form-control" />
                </div>

                {/* Glucose input */}
                <div className="col-md-3">
                    <label className="form-label">Glucose</label>
                    <input name="Glucose" value={form.Glucose} onChange={handleChange} type="number" className="form-control" />
                </div>

                {/* Blood Pressure input */}
                <div className="col-md-3">
                    <label className="form-label">BloodPressure</label>
                    <input name="BloodPressure" value={form.BloodPressure} onChange={handleChange} type="number" className="form-control" />
                </div>

                {/* Skin Thickness input */}
                <div className="col-md-3">
                    <label className="form-label">SkinThickness</label>
                    <input name="SkinThickness" value={form.SkinThickness} onChange={handleChange} type="number" className="form-control" />
                </div>

                {/* Insulin input */}
                <div className="col-md-3">
                    <label className="form-label">Insulin</label>
                    <input name="Insulin" value={form.Insulin} onChange={handleChange} type="number" className="form-control" />
                </div>

                {/* BMI input (supports decimals via step) */}
                <div className="col-md-3">
                    <label className="form-label">BMI</label>
                    <input name="BMI" value={form.BMI} onChange={handleChange} step="0.1" type="number" className="form-control" />
                </div>

                {/* Diabetes Pedigree Function input (high precision) */}
                <div className="col-md-3">
                    <label className="form-label">DiabetesPedigreeFunction</label>
                    <input name="DiabetesPedigreeFunction" value={form.DiabetesPedigreeFunction} onChange={handleChange} step="0.001" type="number" className="form-control" />
                </div>

                {/* Age input */}
                <div className="col-md-3">
                    <label className="form-label">Age</label>
                    <input name="Age" value={form.Age} onChange={handleChange} type="number" className="form-control" />
                </div>

                {/* Submit button; disabled while loading */}
                <div className="col-12">
                    <button type="submit" className="btn btn-primary" disabled={loading}>
                        {loading ? "Predicting..." : "Predict"}
                    </button>
                </div>
            </form>

            {/* If there's a result, render it inside a card */}
            {result && (
                <div className="card mt-4">
                    <div className="card-body">
                        <h5 className="card-title">Result</h5>
                        {/* Human-readable prediction message */}
                        <p className="card-text">{result.prediction}</p>
                        {/* Probability for positive outcome */}
                        <p className="mb-0"><strong>Positive:</strong> {result.probabilities?.positive}</p>
                        {/* Probability for negative outcome */}
                        <p><strong>Negative:</strong> {result.probabilities?.negative}</p>
                    </div>
                </div>
            )}
        </div>
    )
}
