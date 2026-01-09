import { useState, useEffect } from 'react'
import PrescriptionStorageService from '../../services/prescriptionStorageService'
import PrescriptionDisplay from '../prescription/PrescriptionDisplay'

function PrescriptionManagementPage() {
  const [prescriptions, setPrescriptions] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchPrescriptions()
  }, [])

  const fetchPrescriptions = async () => {
    try {
      const fetchedPrescriptions = await PrescriptionStorageService.getUserPrescriptions()
      console.log('Fetched prescriptions for management:', fetchedPrescriptions)
      setPrescriptions(fetchedPrescriptions)
    } catch (error) {
      console.error('Failed to fetch prescriptions:', error)
      setPrescriptions([])
    } finally {
      setLoading(false)
    }
  }

  const handleDeletePrescription = async (prescriptionId) => {
    if (confirm('Are you sure you want to delete this prescription?')) {
      try {
        await PrescriptionStorageService.deletePrescription(prescriptionId)
        // Refresh the list
        await fetchPrescriptions()
        alert('Prescription deleted successfully')
      } catch (error) {
        console.error('Failed to delete prescription:', error)
        alert('Failed to delete prescription. Please try again.')
      }
    }
  }

  if (loading) {
    return (
      <div className="prescription-management-page">
        <h2>Manage Prescription</h2>
        <div className="loading-spinner">Loading prescriptions...</div>
      </div>
    )
  }

  return (
    <div className="prescription-management-page">
      <h2>Manage Prescription</h2>
      {/* <p>Welcome back, John. Here are your saved prescriptions.</p> */}

      <div className="prescriptions-list">
        {prescriptions.length > 0 ? (
          prescriptions.map((rx) => (
            <div key={rx.id} className="prescription-card">
              <PrescriptionDisplay 
                prescriptionData={rx} 
                onDelete={() => handleDeletePrescription(rx.id)}
              />
            </div>
          ))
        ) : (
          <div className="no-prescriptions">
            <p>No prescriptions saved yet.</p>
            <p>Upload prescriptions for drug which required prescription</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default PrescriptionManagementPage
