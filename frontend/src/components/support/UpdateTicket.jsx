import { useState } from 'react'
import './UpdateTicket.css'

function UpdateTicket({ ticket, onUpdate, onCancel }) {
  const [subject, setSubject] = useState(ticket?.subject || '')
  const [description, setDescription] = useState(ticket?.description || '')
  const [priority, setPriority] = useState(ticket?.priority || 'medium')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    try {
      setIsSubmitting(true)
      
      const updatedTicket = {
        id: ticket.id,
        subject: subject,
        description: description,
        priority: priority
      }
      
      await onUpdate(updatedTicket)
      
      // Close update form
      if (onCancel) {
        onCancel()
      }
      
    } catch (error) {
      console.error('Failed to update ticket:', error)
      alert('Failed to update ticket. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleCancel = () => {
    if (onCancel) {
      onCancel()
    }
  }

  return (
    <div className="update-ticket">
      <h3>Update Ticket #{ticket?.id}</h3>
      
      <form onSubmit={handleSubmit} className="update-ticket-form">
        <div className="form-group">
          <label htmlFor="subject">Subject</label>
          <input
            type="text"
            id="subject"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            required
            disabled={isSubmitting}
          />
        </div>

        <div className="form-group">
          <label htmlFor="description">Description</label>
          <textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
            rows={5}
            disabled={isSubmitting}
          />
        </div>

        <div className="form-group">
          <label htmlFor="priority">Priority</label>
          <select
            id="priority"
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            disabled={isSubmitting}
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="urgent">Urgent</option>
          </select>
        </div>

        <div className="form-actions">
          <button
            type="button"
            onClick={handleCancel}
            disabled={isSubmitting}
            className="cancel-btn"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="submit-btn"
          >
            {isSubmitting ? 'Updating...' : 'Update Ticket'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default UpdateTicket
