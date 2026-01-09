import { apiRequest } from '../utils/api'

class PrescriptionStorageService {
  // Save prescription with order association
  static async savePrescription(prescriptionData, orderId = null) {
    try {
      const prescriptionPayload = {
        prescriptionName: prescriptionData.prescriptionName,
        doctor: prescriptionData.doctor,
        issueDate: prescriptionData.issueDate,
        expiryDate: prescriptionData.expiryDate,
        status: prescriptionData.status,
        drugs: prescriptionData.drugs,
        fileName: prescriptionData.fileName,
        orderId: orderId, // Associate with order if provided
        uploadedAt: new Date().toISOString()
      }

      console.log('Saving prescription:', prescriptionPayload)

      const response = await apiRequest('/api/prescriptions', {
        method: 'POST',
        body: JSON.stringify(prescriptionPayload)
      })

      console.log('Prescription saved successfully:', response)
      return response
    } catch (error) {
      console.error('Failed to save prescription:', error)
      // Fallback to localStorage if API fails
      return this.saveToLocalStorage(prescriptionData, orderId)
    }
  }

  // Get all prescriptions for a user
  static async getUserPrescriptions() {
    try {
      const response = await apiRequest('/api/prescriptions')
      console.log('Fetched prescriptions:', response)
      return response.prescriptions || response || []
    } catch (error) {
      console.error('Failed to fetch prescriptions:', error)
      // Fallback to localStorage
      return this.getFromLocalStorage()
    }
  }

  // Get prescriptions for a specific order
  static async getPrescriptionsByOrderId(orderId) {
    try {
      const response = await apiRequest(`/api/prescriptions?orderId=${orderId}`)
      return response.prescriptions || response || []
    } catch (error) {
      console.error('Failed to fetch prescriptions for order:', error)
      // Fallback to localStorage
      return this.getFromLocalStorage().filter(p => p.orderId === orderId)
    }
  }

  // Delete prescription
  static async deletePrescription(prescriptionId) {
    try {
      await apiRequest(`/api/prescriptions/${prescriptionId}`, {
        method: 'DELETE'
      })
      return true
    } catch (error) {
      console.error('Failed to delete prescription:', error)
      // Fallback to localStorage
      return this.deleteFromLocalStorage(prescriptionId)
    }
  }

  // LocalStorage fallback methods
  static saveToLocalStorage(prescriptionData, orderId = null) {
    try {
      const existingPrescriptions = this.getFromLocalStorage()
      const newPrescription = {
        id: 'rx_' + Date.now(),
        prescriptionName: prescriptionData.prescriptionName,
        doctor: prescriptionData.doctor,
        issueDate: prescriptionData.issueDate,
        expiryDate: prescriptionData.expiryDate,
        status: prescriptionData.status,
        drugs: prescriptionData.drugs,
        fileName: prescriptionData.fileName,
        orderId: orderId,
        uploadedAt: new Date().toISOString()
      }

      existingPrescriptions.push(newPrescription)
      localStorage.setItem('user_prescriptions', JSON.stringify(existingPrescriptions))
      
      console.log('Prescription saved to localStorage:', newPrescription)
      return newPrescription
    } catch (error) {
      console.error('Failed to save to localStorage:', error)
      return null
    }
  }

  static getFromLocalStorage() {
    try {
      const stored = localStorage.getItem('user_prescriptions')
      return stored ? JSON.parse(stored) : []
    } catch (error) {
      console.error('Failed to get from localStorage:', error)
      return []
    }
  }

  static deleteFromLocalStorage(prescriptionId) {
    try {
      const existingPrescriptions = this.getFromLocalStorage()
      const updatedPrescriptions = existingPrescriptions.filter(p => p.id !== prescriptionId)
      localStorage.setItem('user_prescriptions', JSON.stringify(updatedPrescriptions))
      return true
    } catch (error) {
      console.error('Failed to delete from localStorage:', error)
      return false
    }
  }

  // Parse prescription from uploaded file (mock implementation)
  static parsePrescriptionFile(file) {
    // In a real implementation, this would use OCR or PDF parsing
    // For now, we'll create a structured prescription based on the file
    const timestamp = Date.now()
    const fileName = file.name.replace(/\.[^/.]+$/, "") // Remove file extension
    
    return {
      prescriptionName: `${fileName} Prescription`,
      doctor: 'Dr. Rao', // Could be extracted from file
      issueDate: new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
      expiryDate: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric', 
        year: 'numeric' 
      }),
      status: 'active',
      drugs: [
        {
          name: 'Amlodipine',
          strength: '5 mg',
          dosage: '1-0-0',
          quantity: '30',
          refillsRemaining: '3'
        }
      ],
      fileName: file.name
    }
  }
}

export default PrescriptionStorageService
