import Enquiry from '../models/Enquiry.js'
import { contactSchema } from '../validators/contactValidator.js'
import { appendEnquiryToSheet } from '../services/googleSheets.js'
import { sendNotification } from '../services/emailService.js'

export const createContact = async (req, res) => {

  // 1. Honeypot spam protection
  if (req.body?.website) {
    return res.status(201).json({ ok: true })
  }

  // 2. Validate form data
  const result = contactSchema.safeParse(req.body ?? {})

  if (!result.success) {
    return res.status(400).json({
      error: result.error.issues[0].message,
    })
  }

  try {

    // 3. Save enquiry in MongoDB
    const enquiry = await Enquiry.create(result.data)

    console.log(
      'Enquiry saved in MongoDB:',
      enquiry._id.toString()
    )

    const serviceStatus = {
      mongodb: true,
      googleSheets: false,
      email: false,
    }

    // 4. Save enquiry in Google Sheets
    try {
      await appendEnquiryToSheet({
        ...result.data,
        createdAt: enquiry.createdAt,
      })

      serviceStatus.googleSheets = true

    } catch (error) {
      console.error(
        'Google Sheets save failed:',
        error.message
      )
    }

    // 5. Send email notification
    try {
      await sendNotification(result.data)

      serviceStatus.email = true

    } catch (error) {
      console.error(
        'Brevo notification failed:',
        error.message
      )
    }

    // 6. Send response
    return res.status(201).json({
      ok: true,
      message: 'Enquiry saved in MongoDB',
      services: serviceStatus,
    })

  } catch (error) {

    console.error('Contact submission error:', error)

    return res.status(500).json({
      error: 'Your enquiry could not be saved. Please try again later.',
    })
  }
}