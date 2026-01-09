import { apiRequest } from '../utils/api'

const supportService = {
  // Ticket Management
  getUserTickets: async () => {
    const response = await apiRequest('api/support/tickets')
    return response
  },

  createTicket: async (ticketData) => {
    const response = await apiRequest('api/support/tickets', {
      method: 'POST',
      body: ticketData
    })
    return response
  },

  updateTicket: async (ticketId, ticketData) => {
    const response = await apiRequest(`api/support/tickets/${ticketId}`, {
      method: 'PUT',
      body: ticketData
    })
    return response
  },

  getTicketMessages: async (ticketId) => {
    const response = await apiRequest(`api/support/tickets/${ticketId}`)
    return response
  },

  addMessage: async (ticketId, message) => {
    const response = await apiRequest(`api/support/tickets/${ticketId}/messages`, {
      method: 'POST',
      body: {
        message: message
      }
    })
    return response
  },

  updateTicketStatus: async (ticketId, status) => {
    const response = await apiRequest(`api/support/tickets/${ticketId}/status`, {
      method: 'PUT',
      body: {
        status: status
      }
    })
    return response
  },

  // FAQ Management
  getAllFAQs: async () => {
    const response = await apiRequest('api/support/faqs')
    return response
  },

  getFAQsByCategory: async (category) => {
    const response = await apiRequest(`api/support/faqs/category/${category}`)
    return response
  },

  searchFAQs: async (search) => {
    const response = await apiRequest(`api/support/faqs/search?q=${search}`)
    return response
  },

  getFAQCategories: async () => {
    const response = await apiRequest('api/support/faqs/categories')
    return response
  },

  // Live Chat
  sendChatMessage: async (message) => {
    const response = await apiRequest('api/support/chat', {
      method: 'POST',
      body: {
        message: message
      }
    })
    return response.data
  },

  // Contact Form
  sendContactMessage: async (contactData) => {
    const response = await apiRequest('api/support/contact', {
      method: 'POST',
      body: contactData
    })
    return response.data
  }
}

export default supportService
