import React from 'react'

function PrescriptionDisplay({ prescriptionData, onDelete }) {
  if (!prescriptionData) {
    return null
  }

  // Extract prescription data from the uploaded file or API response
  const {
    prescriptionName = 'BP meds',
    doctor = 'Dr. Rao',
    issueDate = 'Oct 2025',
    expiryDate = 'March 20, 2025',
    status = 'active',
    drugs = [
      {
        name: 'Amlodipine',
        strength: '5 mg',
        dosage: '1-0-0',
        quantity: '30',
        refillsRemaining: '3'
      }
    ],
    orderId = null,
    uploadedAt = null,
    fileName = null
  } = prescriptionData

  const handleDelete = () => {
    if (onDelete) {
      onDelete()
    }
  }

  return (
    <div className="prescription-display">
      <div className="prescription-card">
        <div className="rx-header">
          <h3>
            <span className={`rx-status ${status}`}>●</span>
            {prescriptionName}–{doctor}
          </h3>
          <button className="delete-rx-btn" onClick={handleDelete}>Delete Prescription</button>
        </div>

        <p className="rx-detail">Prescribing Sector</p>
        <p className="rx-detail">Issue date: {issueDate}</p>
        <p className="rx-detail">Expiry: {expiryDate}</p>
        
        {orderId && (
          <p className="rx-detail">Order ID: #{orderId}</p>
        )}
        
        {uploadedAt && (
          <p className="rx-detail">Uploaded: {new Date(uploadedAt).toLocaleDateString()}</p>
        )}
        
        {fileName && (
          <p className="rx-detail">File: {fileName}</p>
        )}

        <table className="rx-drugs-table">
          <thead>
            <tr>
              <th>Drug</th>
              <th>Strength</th>
              <th>Dosage</th>
              <th>Quantity</th>
              <th>Refills Remaining</th>
            </tr>
          </thead>
          <tbody>
            {drugs.map((drug, index) => (
              <tr key={index}>
                <td>{drug.name}</td>
                <td>{drug.strength}</td>
                <td>{drug.dosage}</td>
                <td>{drug.quantity}</td>
                <td>{drug.refillsRemaining}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default PrescriptionDisplay
